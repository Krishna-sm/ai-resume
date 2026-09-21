# System Architecture & Design Diagrams - CareerMatch AI

This document contains visual diagrams for the **CareerMatch AI** (AI Resume Analyzer & Job Matching System). All diagrams are rendered using standard Mermaid syntax for easy viewing in GitHub, Markdown previewers, and academic project submissions.

---

## 1. System Architecture Diagram

```mermaid
graph TD
    subgraph ClientLayer ["Client Layer (Frontend)"]
        UI_Candidate["Candidate Portal\n(React + TypeScript + Vite)"]
        UI_Recruiter["Recruiter / Admin Portal\n(React + TypeScript + Vite)"]
        UI_Shared["Design System & Shared Components\n(Tailwind CSS + Lucide)"]
    end

    subgraph APILayer ["API & Gateway Layer"]
        FastAPI["FastAPI REST API Gateway\n(CORS, Rate Limiter, Pydantic v2)"]
        AuthMiddleware["JWT Authentication &\nRole-Based Access Control (RBAC)"]
    end

    subgraph ServiceLayer ["Service Layer (Business Logic)"]
        AuthService["Auth Service\n(Password Hashing, Tokens)"]
        ResumeService["Resume Service\n(Upload, Parsing Pipeline)"]
        JobService["Job Service\n(CRUD, Filtering, Status)"]
        AppService["Application Service\n(Apply, Review, Stage Tracking)"]
        MatchingEngine["Explainable Matching Engine\n(TF-IDF + Skill Taxonomy + Experience)"]
        RecService["Recommendation Service\n(Cosine Similarity + Skill Affinity)"]
    end

    subgraph NLPLayer ["AI / NLP Processing Pipeline"]
        PDFParser["PDF Text Extraction\n(PyPDF / Text Cleaning)"]
        SkillExtractor["Skill Normalization Engine\n(Synonym Dictionary + NLP)"]
        ScikitModel["TF-IDF Vectorizer &\nCosine Similarity (Scikit-Learn)"]
    end

    subgraph DataLayer ["Data & Storage Layer"]
        DB[(PostgreSQL / SQLite Database\nSQLAlchemy ORM)]
        FileStore[("File Storage (Uploads/S3)\nRaw PDF Resumes")]
    end

    UI_Candidate -->|HTTPS / JSON| FastAPI
    UI_Recruiter -->|HTTPS / JSON| FastAPI
    FastAPI --> AuthMiddleware
    AuthMiddleware --> ServiceLayer

    ResumeService --> PDFParser
    PDFParser --> SkillExtractor
    ResumeService --> FileStore
    ResumeService --> DB

    MatchingEngine --> SkillExtractor
    MatchingEngine --> ScikitModel

    RecService --> MatchingEngine
    JobService --> DB
    AppService --> DB
    AuthService --> DB
```

---

## 2. Use Case Diagram

```mermaid
graph LR
    Candidate((Candidate))
    Recruiter((Recruiter / Admin))

    subgraph "CareerMatch AI System"
        UC1[Register & Login]
        UC2[Manage Profile]
        UC3[Upload & Parse Resume PDF]
        UC4[View Extracted Skills & Details]
        UC5[Search & Filter Jobs]
        UC6[View AI Match Score & Explanation]
        UC7[Apply for Job]
        UC8[Track Application Status]
        UC9[View Job Recommendations]
        
        UC10[Post & Edit Job Openings]
        UC11[Manage Job Status - Draft/Active/Closed]
        UC12[View Applicants Ranked by Match Score]
        UC13[Inspect Candidate Profile & Resume]
        UC14[Update Application Stage - Review/Shortlist/Hire]
        UC15[View Recruitment Analytics]
    end

    Candidate --> UC1
    Candidate --> UC2
    Candidate --> UC3
    Candidate --> UC4
    Candidate --> UC5
    Candidate --> UC6
    Candidate --> UC7
    Candidate --> UC8
    Candidate --> UC9

    Recruiter --> UC1
    Recruiter --> UC10
    Recruiter --> UC11
    Recruiter --> UC12
    Recruiter --> UC13
    Recruiter --> UC14
    Recruiter --> UC15
```

---

## 3. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ CANDIDATE_PROFILES : "has"
    USERS ||--o{ RECRUITER_PROFILES : "has"
    USERS ||--o{ APPLICATIONS : "submits"
    USERS ||--o{ JOBS : "posts (as recruiter)"

    CANDIDATE_PROFILES ||--o{ RESUMES : "uploads"
    CANDIDATE_PROFILES ||--o{ CANDIDATE_SKILLS : "possesses"

    RESUMES ||--o{ RESUME_PARSED_DATA : "contains"
    
    JOBS ||--o{ JOB_SKILLS : "requires"
    JOBS ||--o{ APPLICATIONS : "receives"

    APPLICATIONS ||--o{ MATCH_RESULTS : "has evaluation"

    USERS {
        int id PK
        string email UK
        string hashed_password
        string full_name
        string role "candidate | recruiter | admin"
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    CANDIDATE_PROFILES {
        int id PK
        int user_id FK
        string phone
        string location
        string headline
        text summary
        string github_url
        string linkedin_url
        float experience_years
        string education_level
        datetime updated_at
    }

    RESUMES {
        int id PK
        int user_id FK
        string filename
        string file_path
        string file_size
        string mime_type
        string status "uploaded | processing | processed | failed"
        datetime uploaded_at
    }

    RESUME_PARSED_DATA {
        int id PK
        int resume_id FK
        json raw_text
        json extracted_skills
        json extracted_education
        json extracted_experience
        json contact_info
        datetime parsed_at
    }

    JOBS {
        int id PK
        int recruiter_id FK
        string title
        string company
        text description
        float min_experience_years
        float max_experience_years
        string education_required
        string location
        string employment_type "Full-time | Part-time | Remote | Internship"
        string salary_range
        string status "draft | active | closed"
        datetime created_at
        datetime updated_at
    }

    JOB_SKILLS {
        int id PK
        int job_id FK
        string skill_name
        boolean is_required "true = required, false = preferred"
        float weight
    }

    APPLICATIONS {
        int id PK
        int job_id FK
        int candidate_id FK
        int resume_id FK
        string status "applied | under_review | shortlisted | rejected | hired"
        text recruiter_notes
        datetime applied_at
        datetime updated_at
    }

    MATCH_RESULTS {
        int id PK
        int application_id FK
        float overall_match_score
        float skill_match_score
        float experience_score
        float semantic_score
        json matched_skills
        json missing_skills
        text explanation_text
        datetime calculated_at
    }
```

---

## 4. Data Flow Diagrams (DFD)

### Level 0 DFD (Context Diagram)

```mermaid
graph TD
    Candidate[Candidate]
    Recruiter[Recruiter / Admin]
    System((CareerMatch AI System))
    DB[(Database & Resume Storage)]

    Candidate -->|Registration / Profile / Resume PDF| System
    System -->|Extracted Data / Match Scores / Job Listings| Candidate

    Recruiter -->|Job Postings / Status Updates| System
    System -->|Ranked Candidates / Match Explanations / Analytics| Recruiter

    System <-->|Read / Write Data & Resumes| DB
```

### Level 1 DFD (Subsystems & Processes)

```mermaid
graph TD
    Candidate[Candidate]
    Recruiter[Recruiter]

    P1((1.0 Authentication & User Profile))
    P2((2.0 Resume Ingestion & NLP Parsing))
    P3((3.0 Job Posting & Management))
    P4((4.0 Explainable Matching & Recommendation Engine))
    P5((5.0 Application Lifecycle Tracking))

    D1[(Users Store)]
    D2[(Resumes & Parsed Data Store)]
    D3[(Jobs & Job Skills Store)]
    D4[(Applications & Match Store)]

    Candidate -->|Credentials| P1
    Recruiter -->|Credentials| P1
    P1 <--> D1

    Candidate -->|Upload PDF Resume| P2
    P2 -->|Raw PDF & Structured JSON| D2

    Recruiter -->|Create / Update Job Openings| P3
    P3 -->|Store Job Specs| D3

    D2 -->|Resume Skills & Exp| P4
    D3 -->|Job Criteria| P4
    P4 -->|Match Score & Explainability Payload| Candidate
    P4 -->|Ranked Applicants Breakdown| Recruiter
    P4 -->|Save Calculation| D4

    Candidate -->|Apply for Job| P5
    P5 -->|Update Application Record| D4
    Recruiter -->|Change Stage Shortlist/Reject/Hire| P5
```

---

## 5. Sequence Diagrams

### Sequence Diagram 1: Resume Upload, Parsing, and Matching Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    participant Frontend as React Frontend
    participant API as FastAPI Gateway
    participant Parser as Resume Parser & NLP
    participant Engine as Matching Engine
    participant DB as Database

    Candidate->>Frontend: Select & Upload Resume PDF
    Frontend->>API: POST /api/resumes (multipart/form-data)
    API->>API: Validate MIME type & file size (<5MB)
    API->>DB: Save Resume Record (status='processing')
    API->>Parser: Trigger Extraction Pipeline(file_path)
    
    Parser->>Parser: Extract raw text from PDF
    Parser->>Parser: Clean and normalize text
    Parser->>Parser: Identify sections (Skills, Exp, Edu)
    Parser->>Parser: Match against Skill Taxonomy
    Parser-->>API: Return Structured Parsed Data JSON
    
    API->>DB: Save Parsed Data & update status='processed'
    API-->>Frontend: 201 Created (Extracted Skills & Summary)
    Frontend-->>Candidate: Display Parsed Profile & Verified Skills
    
    Candidate->>Frontend: Browse Jobs
    Frontend->>API: GET /api/jobs/:id/match
    API->>Engine: Calculate Match(Candidate Resume, Job Specs)
    Engine->>Engine: Compare Required/Preferred Skills
    Engine->>Engine: Calculate TF-IDF Semantic Cosine Score
    Engine->>Engine: Compute Experience Alignment
    Engine-->>API: Return Match Score %, Matched Skills, Missing Skills, Compatibility
    API-->>Frontend: 200 OK (Explainable Match Payload)
    Frontend-->>Candidate: Render Transparent Match Breakdown Card
```

### Sequence Diagram 2: Job Application and Recruiter Evaluation Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    actor Recruiter
    participant Frontend as React Frontend
    participant API as FastAPI Gateway
    participant Engine as Matching Engine
    participant DB as Database

    Candidate->>Frontend: Click 'Apply Now'
    Frontend->>API: POST /api/jobs/:id/apply (resume_id)
    API->>DB: Verify no duplicate application
    API->>Engine: Generate formal Match Result snapshot
    Engine-->>API: Match Breakdown
    API->>DB: Insert Application record (status='applied')
    API->>DB: Insert Match Result snapshot
    API-->>Frontend: 201 Created (Application Submitted)

    Recruiter->>Frontend: Open Job Applicants Dashboard
    Frontend->>API: GET /api/jobs/:id/applications
    API->>DB: Query applicants with match results
    DB-->>API: Return sorted by match_score DESC
    API-->>Frontend: 200 OK (Ranked Candidates)
    Frontend-->>Recruiter: Render Applicant Table with Match Badges

    Recruiter->>Frontend: Click 'Shortlist' & add interview note
    Frontend->>API: PATCH /api/applications/:id/status
    API->>DB: Update status='shortlisted', recruiter_notes
    API-->>Frontend: 200 OK (Status Updated)
    
    Candidate->>Frontend: Check 'My Applications'
    Frontend->>API: GET /api/applications/me
    API-->>Frontend: Return status='shortlisted'
    Frontend-->>Candidate: Display Updated Progress Stepper
```

---

## 6. Deployment Diagram

```mermaid
graph TD
    subgraph ClientDevice ["Client Device"]
        Browser["Modern Web Browser (Desktop / Mobile)\nChrome / Firefox / Safari"]
    end

    subgraph FrontendHosting ["Frontend Hosting (Vercel / Cloudflare / Static Server)"]
        SPA["Vite + React Single Page Application (SPA)\nHTML5 / JS Bundle / CSS Bundle"]
    end

    subgraph CloudServer ["Backend Server (Docker / Linux VM / Render)"]
        Nginx["Nginx Reverse Proxy & SSL Termination"]
        Uvicorn["Uvicorn ASGI Server"]
        FastAPIApp["FastAPI Application\n(Python 3.9+ runtime)"]
        StaticUploads["Local Static File Store\n(/uploads/resumes/*.pdf)"]
        
        Nginx -->|Proxy Pass http://127.0.0.1:8000| Uvicorn
        Uvicorn --> FastAPIApp
        FastAPIApp <--> StaticUploads
    end

    subgraph DatabaseLayer ["Managed Database Service"]
        PostgresDB[(PostgreSQL / SQLite Storage\nACID Compliant)]
    end

    Browser -->|HTTPS :443| SPA
    SPA -->|HTTPS REST API Calls| Nginx
    FastAPIApp <-->|SQLAlchemy Engine / Connection Pool| PostgresDB
```
