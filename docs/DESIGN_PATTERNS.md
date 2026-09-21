# Feature-Driven Architecture & Design Patterns Documentation - CareerMatch AI

This document details the **Feature-Driven Development (FDD)** methodology, modular feature architecture, and software design patterns implemented across both the **Frontend** and **Backend** of **CareerMatch AI**.

---

## 1. Feature-Driven Development (FDD) Overview

Feature-Driven Development (FDD) is a client-centric, iterative software engineering methodology centered around high-cohesion, low-coupling business features. In CareerMatch AI, we adhere to the 5 core milestones of FDD:

```
┌─────────────────────────┐
│ 1. Develop Overall Model│ (Domain & Entity models for Candidates, Jobs, Matches)
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 2. Build Feature List   │ (Grouped into functional Feature Sets)
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 3. Plan by Feature      │ (Iterative sprints & ownership)
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 4. Design by Feature    │ (Feature interfaces, DTOs, schemas, and UI components)
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 5. Build by Feature     │ (Test-driven unit logic, service integration & UI validation)
└─────────────────────────┘
```

### Core Business Features List in CareerMatch AI:

1. **`auth`**: User registration, role-based login (Candidate / Recruiter / Admin), token validation, password encryption.
2. **`profile`**: Candidate profile management, career history, headline, contact coordinates.
3. **`resumes`**: PDF ingestion, text extraction, structural section segmentation, skill extraction.
4. **`jobs`**: Job posting lifecycle (Draft, Active, Closed), skill weighting, query filtering.
5. **`matching`**: Explainable matching engine, taxonomy normalization, TF-IDF cosine similarity, breakdown computation.
6. **`applications`**: Application submission, status pipeline transitions, recruiter review notes.
7. **`recommendations`**: AI-driven personalized job discovery for candidates.
8. **`analytics`**: Recruiter metrics and candidate pipeline diagnostics.

---

## 2. Frontend Architecture: Feature-Based Folder Structure (FDD)

In the frontend React application, rather than segregating by technical types (e.g., throwing all components in a global `/components` folder), we implement a **Feature-Driven Folder Structure (Vertical Slices)**.

### 2.1 Directory Layout

```
frontend/src/
├── app/                      # Application entry, router, root providers
│   ├── App.tsx
│   ├── routes.tsx
│   └── providers.tsx
│
├── assets/                   # Static images, logos, global styles
│
├── components/               # Global shared & reusable presentation components
│   ├── ui/                   # Primitive design system (Button, Input, Card, Modal, Badge)
│   ├── layout/               # Shell layouts (Navbar, Sidebar, Footer, PageHeader)
│   └── feedback/             # Skeleton loaders, Error boundaries, Toast notifications
│
├── features/                 # ⭐️ DOMAIN FEATURES (FDD SLICES)
│   ├── auth/
│   │   ├── api/              # Feature-specific API endpoints (login, register, me)
│   │   ├── components/       # Auth forms (LoginForm, RegisterForm, RoleSelector)
│   │   ├── hooks/            # useAuth, useSession
│   │   ├── types/            # AuthRequest, AuthResponse, UserSession
│   │   └── index.ts          # Public feature API export
│   │
│   ├── resumes/
│   │   ├── api/              # uploadResume, getParsedResume, deleteResume
│   │   ├── components/       # ResumeUploader, ParsedSkillsList, SectionPreview
│   │   ├── hooks/            # useResumeUpload, useParsedResume
│   │   ├── types/            # ResumeMetadata, ParsedResumeData, ExtractedSkill
│   │   └── index.ts
│   │
│   ├── jobs/
│   │   ├── api/              # fetchJobs, getJobById, createJob, updateJobStatus
│   │   ├── components/       # JobCard, JobFilterBar, JobDetailsModal, JobPostForm
│   │   ├── hooks/            # useJobs, useJobDetails, useJobFilters
│   │   ├── types/            # JobPosting, JobSkill, JobFilterParams
│   │   └── index.ts
│   │
│   ├── matching/
│   │   ├── api/              # fetchJobMatch, fetchCandidateMatches
│   │   ├── components/       # MatchScoreDial, MatchBreakdownCard, MissingSkillsList
│   │   ├── hooks/            # useJobMatch
│   │   ├── types/            # MatchBreakdown, SkillScore, ExperienceFit
│   │   └── index.ts
│   │
│   ├── applications/
│   │   ├── api/              # applyForJob, getMyApplications, updateApplicationStage
│   │   ├── components/       # ApplicationCard, StatusStepper, RecruiterApplicantTable
│   │   ├── hooks/            # useApplications, useApplicationStatus
│   │   ├── types/            # Application, ApplicationStatus, RecruiterNote
│   │   └── index.ts
│   │
│   └── analytics/
│       ├── api/              # getRecruiterStats, getCandidateStats
│       ├── components/       # MetricCard, PipelineFunnelChart, SkillGapInsights
│       └── types/            # AnalyticsSummary, StageCount
│
├── hooks/                    # Global utility hooks (useDebounce, useMediaQuery, useLocalStorage)
├── lib/                      # External library instances (axiosInstance, queryClient)
├── store/                    # Global stores only where necessary (authStore, themeStore)
├── types/                    # Cross-cutting global TypeScript interfaces
└── utils/                    # Formatting helpers (formatCurrency, formatDate, calculatePercentage)
```

### 2.2 Feature Encapsulation Rule

Each feature directory exposes a public entry point (`index.ts`). External modules may only import exported symbols from the feature's `index.ts` rather than deeply reaching into its internal component hierarchy:

```typescript
// ✅ Good: Consuming via public feature contract
import { MatchBreakdownCard, useJobMatch } from '@/features/matching';

// ❌ Bad: Leaking internal feature encapsulation
import { MatchBreakdownCard } from '@/features/matching/components/MatchBreakdownCard';
```

---

## 3. Frontend Design Patterns

### 3.1 Container / Presentational Pattern

- **Presentational Components**: Pure, stateless UI elements focused strictly on styling and rendering props (e.g. `MatchScoreDial.tsx`, `JobBadge.tsx`).
- **Container / Hook Components**: Manage asynchronous fetching, TanStack Query lifecycle, and event dispatching (e.g. `JobDetailsContainer.tsx`, `ResumeUploader.tsx`).

### 3.2 Custom Hook Pattern (Separation of Concerns)

Encapsulates stateful logic and HTTP communications into domain-specific reusable hooks:

```typescript
// features/matching/hooks/useJobMatch.ts
export function useJobMatch(jobId: number) {
  return useQuery({
    queryKey: ['jobMatch', jobId],
    queryFn: () => matchingApi.getMatchExplanation(jobId),
    staleTime: 5 * 60 * 1000,
  });
}
```

### 3.3 Compound Component Pattern

Used in complex interactive widgets such as `Modal`, `Tabs`, and `Accordion` allowing flexible, declarative JSX composition:

```tsx
<Modal open={isOpen} onClose={handleClose}>
  <Modal.Header title="AI Match Breakdown" />
  <Modal.Body>
    <MatchBreakdownCard breakdown={data} />
  </Modal.Body>
  <Modal.Footer>
    <Button variant="outline" onClick={handleClose}>
      Close
    </Button>
    <Button variant="primary" onClick={handleApply}>
      Apply Now
    </Button>
  </Modal.Footer>
</Modal>
```

### 3.4 Adapter / Data Transfer Object (DTO) Mapper Pattern

Converts snake_case backend JSON payloads into camelCase strictly typed frontend models before reaching UI views.

---

## 4. Backend Architecture: Feature Modules & Clean Layering

The backend follows a **Modular Monolith** architecture with **Feature-Centric Layers** (Vertical Slices backed by Clean Architecture):

```
backend/app/
├── core/                     # Cross-cutting foundation
│   ├── config.py             # App Settings & Environment variables (Singleton)
│   ├── security.py           # Password hashing & JWT cryptography
│   ├── database.py           # SQLAlchemy Engine, SessionLocal, Base Model
│   └── exceptions.py         # Global custom exception handlers
│
├── api/                      # Routing & Gateway layer
│   ├── deps.py               # Dependency Injection providers (get_db, get_current_user)
│   └── routes/               # HTTP Routers grouped by Feature
│       ├── auth.py           # /api/auth routes
│       ├── users.py          # /api/users routes
│       ├── resumes.py        # /api/resumes routes
│       ├── jobs.py           # /api/jobs routes
│       ├── matching.py       # /api/jobs/:id/match routes
│       ├── applications.py   # /api/applications routes
│       ├── recommendations.py# /api/recommendations routes
│       └── analytics.py      # /api/analytics routes
│
├── models/                   # Database Entities (SQLAlchemy ORM)
│   ├── user.py
│   ├── profile.py
│   ├── resume.py
│   ├── job.py
│   ├── job_skill.py
│   └── application.py
│
├── schemas/                  # Pydantic Schemas / DTOs for Request/Response validation
│   ├── auth.py
│   ├── user.py
│   ├── resume.py
│   ├── job.py
│   ├── matching.py
│   └── application.py
│
├── services/                 # ⭐️ Pure Domain Logic & Business Rules
│   ├── auth_service.py       # User registration, token generation
│   ├── resume_service.py     # File storage & parsing coordination
│   ├── resume_parser.py      # PDF text cleaning & structural extraction
│   ├── skill_extractor.py    # Taxonomy normalization & alias mapping
│   ├── matching_service.py   # Explainable match computation
│   ├── recommendation_service.py # Job affinity scoring
│   └── application_service.py# State machine & lifecycle management
│
├── repositories/             # Data Access Layer (Repository Pattern)
│   ├── base_repository.py    # Generic CRUD operations
│   ├── user_repository.py
│   ├── resume_repository.py
│   ├── job_repository.py
│   └── application_repository.py
│
└── utils/                    # Reusable helper functions
    ├── pdf_extractor.py      # Raw byte parsing
    └── text_processing.py    # Token cleaning & regex helpers
```

---

## 5. Backend Software Design Patterns

### 5.1 Repository Pattern (Data Access Abstraction)

Decouples domain services from raw SQLAlchemy SQL queries. Enables seamless testing with mock databases and protects against query duplication:

```python
# repositories/job_repository.py
class JobRepository(BaseRepository[Job]):
    def get_active_jobs_with_skills(self, db: Session, skip: int = 0, limit: int = 20) -> List[Job]:
        return (
            db.query(Job)
            .options(joinedload(Job.skills))
            .filter(Job.status == JobStatus.ACTIVE)
            .offset(skip)
            .limit(limit)
            .all()
        )
```

### 5.2 Service Layer Pattern (Business Logic Decoupling)

HTTP route handlers are thin orchestrators. All domain decisions (e.g. calculating similarity, verifying candidate eligibility) reside strictly inside the `Service` layer:

```python
# api/routes/jobs.py (Thin controller)
@router.get("/{job_id}/match", response_model=StandardResponse[MatchBreakdownResponse])
def get_job_match(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate")),
    matching_service: MatchingService = Depends(get_matching_service)
):
    match_result = matching_service.calculate_match(db, user_id=current_user.id, job_id=job_id)
    return StandardResponse(success=True, data=match_result)
```

### 5.3 Dependency Injection (DI) Pattern

FastAPI's `Depends` framework injects database sessions, authentication contexts, and service instances, promoting testability and inversion of control:

```python
def get_matching_service(
    skill_extractor: SkillExtractor = Depends(get_skill_extractor),
    job_repo: JobRepository = Depends(get_job_repo)
) -> MatchingService:
    return MatchingService(skill_extractor=skill_extractor, job_repo=job_repo)
```

### 5.4 Strategy & Pipeline Pattern (Resume Parsing & NLP)

Resume parsing is composed as an extensible sequential pipeline of transformation strategies:

```
[Raw PDF Bytes]
      │
      ▼ (Strategy 1: PDF Text Extraction)
[Clean String Buffer]
      │
      ▼ (Strategy 2: Structural Section Partitioning)
[Section Dictionaries: Edu, Exp, Skills]
      │
      ▼ (Strategy 3: Taxonomy Matching & Entity Normalization)
[Structured ParsedResume DTO]
```

### 5.5 State Pattern / Finite State Machine (Application Lifecycle)

Job applications follow deterministic stage transitions:

```mermaid
stateDiagram-v2
    [*] --> Applied: Candidate Submits
    Applied --> UnderReview: Recruiter Opens Resume
    UnderReview --> Shortlisted: Candidate Selected for Interview
    UnderReview --> Rejected: Candidate Does Not Meet Criteria
    Shortlisted --> Hired: Final Offer Accepted
    Shortlisted --> Rejected: Failed Interview Rounds
    Applied --> Withdrawn: Candidate Cancels Application
```

### 5.6 Data Transfer Object (DTO) Pattern

Pydantic v2 schemas act as strict DTO boundaries. Internal database columns (e.g., `hashed_password`) are never leaked to external clients.

### 5.7 Singleton Pattern

Configuration objects (`Settings` via `pydantic_settings`) and database engine connection pools are initialized once and shared across worker threads.

---

## 6. Benefits of FDD in CareerMatch AI

| Criteria             | Traditional Layered Architecture                                 | Feature-Driven Development (FDD)                                   |
| :------------------- | :--------------------------------------------------------------- | :----------------------------------------------------------------- |
| **Code Navigation**  | Dispersed across folders (jumping between 5 distant directories) | **Localized in feature slice (components, api, types together)**   |
| **Team Scaling**     | Merge conflicts in shared giant controllers/components           | **Independent feature development with zero cross-talk**           |
| **Feature Deletion** | Risky; hard to know which hooks/types belong to a feature        | **Delete the feature folder cleanly without regressions**          |
| **Testability**      | Hard to isolate UI from network layer                            | **Independent unit testing of feature reducers, services & hooks** |
| **Academic Defense** | Often criticized as chaotic "starter templates"                  | **Showcases disciplined enterprise software architecture**         |
