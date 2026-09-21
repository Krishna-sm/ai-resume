# REST API Documentation - CareerMatch AI

This document provides complete technical specifications for the **CareerMatch AI** REST API.

**Base URL**: `http://localhost:8000/api`  
**Interactive Swagger UI**: `http://localhost:8000/docs`  
**ReDoc Documentation**: `http://localhost:8000/redoc`

---

## 1. Authentication & Security

All protected endpoints require a valid JSON Web Token (JWT) supplied in the HTTP `Authorization` header:

```http
Authorization: Bearer <access_token>
```

### Roles:

- `candidate`: Standard job seeker permissions (upload resume, view/apply for jobs, track applications).
- `recruiter`: Employer permissions (create/edit jobs, view ranked applicants, change application status).
- `admin`: Full administrative access.

---

## 2. Standard Response Format

### Success Response:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

### Error Response:

```json
{
  "success": false,
  "message": "Detailed error message",
  "error_code": "RESOURCE_NOT_FOUND",
  "details": []
}
```

---

## 3. Endpoints Specification

### 3.1 Authentication (`/auth`)

#### `POST /auth/register`

Create a new user account.

**Request Body**:

```json
{
  "email": "alex.dev@example.com",
  "password": "SecurePassword123!",
  "full_name": "Alex Developer",
  "role": "candidate" // "candidate" | "recruiter"
}
```

**Response (201 Created)**:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "alex.dev@example.com",
      "full_name": "Alex Developer",
      "role": "candidate",
      "created_at": "2026-09-21T10:00:00Z"
    },
    "access_token": "eyJhbGciOiJIUzI1Ni...",
    "token_type": "bearer"
  }
}
```

---

#### `POST /auth/login`

Authenticate user and obtain JWT access token.

**Request Body**:

```json
{
  "email": "alex.dev@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200 OK)**:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "email": "alex.dev@example.com",
      "full_name": "Alex Developer",
      "role": "candidate"
    },
    "access_token": "eyJhbGciOiJIUzI1Ni...",
    "token_type": "bearer"
  }
}
```

---

#### `GET /auth/me`

Retrieve current authenticated user details.  
_Headers_: `Authorization: Bearer <token>`

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "alex.dev@example.com",
    "full_name": "Alex Developer",
    "role": "candidate",
    "profile": {
      "phone": "+1-555-0199",
      "location": "San Francisco, CA",
      "headline": "Senior Full Stack Engineer",
      "experience_years": 4.5
    }
  }
}
```

---

### 3.2 Candidate Profile & Resume Management (`/resumes`, `/users`)

#### `POST /resumes`

Upload a resume PDF for NLP processing and skill extraction.  
_Headers_: `Authorization: Bearer <token>` (Candidate only)  
_Content-Type_: `multipart/form-data`

**Form Data**:

- `file`: `resume.pdf` (PDF file, max 5MB)

**Response (201 Created)**:

```json
{
  "success": true,
  "message": "Resume uploaded and parsed successfully",
  "data": {
    "id": 101,
    "filename": "Alex_Resume_2026.pdf",
    "status": "processed",
    "parsed_data": {
      "contact_info": {
        "email": "alex.dev@example.com",
        "phone": "+1-555-0199",
        "linkedin": "linkedin.com/in/alexdev",
        "github": "github.com/alexdev"
      },
      "skills": [
        "React",
        "TypeScript",
        "Node.js",
        "Python",
        "FastAPI",
        "PostgreSQL",
        "Docker",
        "Tailwind CSS"
      ],
      "education": [
        {
          "degree": "Master of Computer Applications",
          "institution": "National University of Technology",
          "year": "2024"
        }
      ],
      "experience": [
        {
          "role": "Full Stack Developer",
          "company": "TechNova Solutions",
          "duration": "2024 - Present",
          "description": "Developed microservices and frontend web apps."
        }
      ],
      "estimated_experience_years": 3.5
    },
    "uploaded_at": "2026-09-21T10:15:00Z"
  }
}
```

---

#### `GET /resumes/me`

Fetch candidate's active resumes and parsed extractions.  
_Headers_: `Authorization: Bearer <token>`

---

### 3.3 Job Management (`/jobs`)

#### `GET /jobs`

Search and filter published jobs.  
_Query Parameters_:

- `search` (string, optional): Keyword query for title/company/description.
- `location` (string, optional): e.g. "Remote", "San Francisco"
- `employment_type` (string, optional): e.g. "Full-time", "Internship"
- `skill` (string, optional): Filter by required skill name.
- `status` (string, default "active"): "active" | "draft" | "closed"
- `page` (int, default 1), `limit` (int, default 10)

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "title": "Senior Frontend Engineer",
        "company": "CloudScale Inc.",
        "location": "Remote / San Francisco",
        "employment_type": "Full-time",
        "salary_range": "$130,000 - $160,000",
        "min_experience_years": 3.0,
        "required_skills": ["React", "TypeScript", "Tailwind CSS", "Next.js"],
        "preferred_skills": ["GraphQL", "Docker", "Jest"],
        "status": "active",
        "created_at": "2026-09-20T08:00:00Z"
      }
    ],
    "total": 24,
    "page": 1,
    "limit": 10
  }
}
```

---

#### `POST /jobs`

Create a new job posting.  
_Headers_: `Authorization: Bearer <token>` (Recruiter only)

**Request Body**:

```json
{
  "title": "Full Stack Python/React Developer",
  "company": "InnovateLabs",
  "description": "We are seeking a talented full stack developer to build scalable cloud solutions.",
  "location": "Remote",
  "employment_type": "Full-time",
  "salary_range": "$110,000 - $140,000",
  "min_experience_years": 2.0,
  "education_required": "Bachelor's or Master's in Computer Science",
  "required_skills": ["Python", "FastAPI", "React", "PostgreSQL"],
  "preferred_skills": ["Docker", "AWS", "Redis"],
  "status": "active"
}
```

---

### 3.4 Explainable AI Matching (`/jobs/:id/match`)

#### `GET /jobs/:id/match`

Calculate transparent, explainable match breakdown between candidate's resume and job requirements.  
_Headers_: `Authorization: Bearer <token>` (Candidate only)

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "job_id": 1,
    "job_title": "Full Stack Python/React Developer",
    "overall_match_score": 85.0,
    "score_breakdown": {
      "skill_score": 88.0,
      "experience_score": 100.0,
      "semantic_cosine_score": 76.5
    },
    "matched_skills": [
      { "name": "Python", "category": "Backend", "is_required": true },
      { "name": "FastAPI", "category": "Backend", "is_required": true },
      { "name": "React", "category": "Frontend", "is_required": true },
      { "name": "PostgreSQL", "category": "Database", "is_required": true },
      { "name": "Docker", "category": "DevOps", "is_required": false }
    ],
    "missing_skills": [
      { "name": "AWS", "category": "Cloud", "is_required": false, "impact": "preferred" },
      { "name": "Redis", "category": "Database", "is_required": false, "impact": "preferred" }
    ],
    "experience_compatibility": {
      "required_years": 2.0,
      "detected_years": 3.5,
      "status": "Meets or exceeds requirement"
    },
    "explanation": "High skill compatibility: Candidate matches 4/4 required skills and 1/3 preferred skills with adequate professional experience."
  }
}
```

---

### 3.5 Applications (`/applications`, `/jobs/:id/apply`)

#### `POST /jobs/:id/apply`

Submit job application.  
_Headers_: `Authorization: Bearer <token>` (Candidate only)

**Request Body**:

```json
{
  "resume_id": 101,
  "cover_note": "Excited to apply with strong background in FastAPI and React."
}
```

**Response (201 Created)**:

```json
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "application_id": 501,
    "job_id": 1,
    "status": "applied",
    "match_score": 85.0,
    "applied_at": "2026-09-21T10:30:00Z"
  }
}
```

---

#### `PATCH /applications/:id/status`

Update candidate application status.  
_Headers_: `Authorization: Bearer <token>` (Recruiter only)

**Request Body**:

```json
{
  "status": "shortlisted", // "applied" | "under_review" | "shortlisted" | "rejected" | "hired"
  "recruiter_notes": "Strong technical background. Scheduled initial interview."
}
```

---

### 3.6 Recommendations & Analytics

#### `GET /recommendations/jobs`

Get personalized job recommendations ranked by AI match percentage for the logged-in candidate.

#### `GET /analytics/recruiter`

Fetch recruiter dashboard metrics (Active jobs count, Total applications, Average candidate match score, Status breakdown).

#### `GET /analytics/candidate`

Fetch candidate dashboard statistics (Profile completeness %, Total applications submitted, Shortlisted count, Top skill strengths).
