# Backend Testing Strategy & Test Case Design Patterns - CareerMatch AI

This document defines the backend testing architecture, testing design patterns, and comprehensive test suite specifications for the **CareerMatch AI** platform using **Pytest**, **HTTPX / FastAPI TestClient**, and **SQLAlchemy in-memory fixtures**.

---

## 1. Testing Design Patterns & Methodology

The backend test suite employs industry-standard testing design patterns to ensure reliability, test isolation, and maintainability:

### 1.1 Arrange-Act-Assert (AAA) Pattern

Every test is partitioned into 3 distinct logical phases:

- **Arrange**: Set up fixtures, seed test entities, instantiate services, and mock external boundaries.
- **Act**: Execute the domain method, trigger HTTP API endpoint, or run NLP extraction.
- **Assert**: Validate return values, response HTTP codes, database side effects, and state transitions.

```python
def test_skill_extraction_with_synonyms(skill_extractor):
    # 1. Arrange
    raw_text = "Proficient in ReactJS, ES6, Postgres, and Docker containerization."

    # 2. Act
    extracted = skill_extractor.extract_skills(raw_text)

    # 3. Assert
    assert "React" in extracted
    assert "JavaScript" in extracted
    assert "PostgreSQL" in extracted
    assert "Docker" in extracted
```

---

### 1.2 Fixture Factory Pattern (Pytest Fixtures)

Instead of hardcoding objects across test files, reusable fixture factories in `conftest.py` yield clean, isolated resources:

- `db_session`: In-memory SQLite transaction rolled back after every test.
- `client`: FastAPI `TestClient` initialized with dependency overrides.
- `candidate_token` / `recruiter_token`: Valid pre-generated JWT tokens with assigned roles.
- `sample_job`: Active job instance with predefined required/preferred skills.
- `sample_resume_text`: Realistic multi-page resume string.

---

### 1.3 Dependency Inversion & Mocking Pattern

Using FastAPI's `app.dependency_overrides`, external dependencies (like remote storage or heavy OCR) can be swapped with test doubles without touching production code.

---

## 2. Test Architecture & Directory Structure

```
backend/tests/
├── conftest.py                   # Global fixtures, TestClient, In-Memory DB setup
│
├── unit/                         # Unit Tests (Fast, no network, isolated logic)
│   ├── test_security.py          # Password hashing, JWT encoding/decoding, expiration
│   ├── test_skill_extractor.py   # Synonym mapping, regex cleaning, taxonomy lookup
│   ├── test_matching_engine.py   # Mathematical scoring formula, 0%/100%/partial matches
│   └── test_state_machine.py     # Application status transition rules
│
├── integration/                  # Integration & Repository Tests (SQLAlchemy DB)
│   ├── test_user_repository.py   # User creation, duplicate email check, role filters
│   ├── test_job_repository.py    # Job search queries, skill filters, pagination
│   └── test_application_repo.py  # Application storage, cascade rules, match result links
│
└── api/                          # End-to-End API Route Tests (FastAPI TestClient)
    ├── test_auth_api.py          # POST /api/auth/register, login, me, invalid credentials
    ├── test_resumes_api.py       # POST /api/resumes (PDF upload, validation, parsing)
    ├── test_jobs_api.py          # POST, GET, PATCH, DELETE /api/jobs
    ├── test_matching_api.py      # GET /api/jobs/:id/match (explainability payload)
    ├── test_applications_api.py  # POST apply, PATCH status, candidate/recruiter access
    └── test_analytics_api.py     # GET recruiter/candidate dashboard metrics
```

---

## 3. Comprehensive Backend Test Case Matrix

### 3.1 Feature: Authentication & RBAC (`/api/auth`)

| Test ID       | Test Scenario                             | Input Data                                          | Expected Output                             | Pattern Tested            |
| :------------ | :---------------------------------------- | :-------------------------------------------------- | :------------------------------------------ | :------------------------ |
| `TC-AUTH-001` | Candidate registration with valid data    | Unique email, password, full name, role="candidate" | HTTP 201, User created, JWT token returned  | Service Layer + DTO       |
| `TC-AUTH-002` | Duplicate email registration rejection    | Existing email                                      | HTTP 400, `EMAIL_ALREADY_EXISTS` error code | Repository + Exception    |
| `TC-AUTH-003` | User login with correct credentials       | Valid email & password                              | HTTP 200, JWT token returned                | Security / Bcrypt         |
| `TC-AUTH-004` | User login with incorrect password        | Valid email, wrong password                         | HTTP 401, `INVALID_CREDENTIALS`             | Security / Bcrypt         |
| `TC-AUTH-005` | Access protected route without token      | No `Authorization` header                           | HTTP 401, `UNAUTHORIZED`                    | RBAC Middleware           |
| `TC-AUTH-006` | Candidate attempting recruiter-only route | Candidate JWT on `POST /api/jobs`                   | HTTP 403, `FORBIDDEN_ROLE`                  | Dependency Injection RBAC |

---

### 3.2 Feature: Resume Ingestion & NLP Skill Extraction (`services/resume_parser.py`, `services/skill_extractor.py`)

| Test ID      | Test Scenario                  | Input Data                                    | Expected Output                                            | Pattern Tested         |
| :----------- | :----------------------------- | :-------------------------------------------- | :--------------------------------------------------------- | :--------------------- |
| `TC-NLP-001` | Extract text from standard PDF | Sample single/multi-page PDF byte stream      | Extracted string matches expected resume text              | Pipeline Strategy      |
| `TC-NLP-002` | Reject non-PDF file upload     | Text file renamed to `.pdf` (invalid MIME)    | HTTP 400, `INVALID_FILE_TYPE`                              | Boundary Validation    |
| `TC-NLP-003` | Reject oversized resume upload | PDF file $> 5\text{MB}$                       | HTTP 413 / 400, `FILE_SIZE_EXCEEDED`                       | Boundary Validation    |
| `TC-NLP-004` | Skill synonym normalization    | "ReactJS", "ES6", "Postgres", "AWS EC2"       | Normalized: `["React", "JavaScript", "PostgreSQL", "AWS"]` | Skill Taxonomy         |
| `TC-NLP-005` | Contact entity extraction      | Resume with email, phone, github, linkedin    | Parsed dictionary with correct email and social links      | Regex / NLP Extraction |
| `TC-NLP-006` | Section header segmentation    | Text with `EDUCATION`, `EXPERIENCE`, `SKILLS` | Separated dictionary blocks for each section               | Structural Parser      |

---

### 3.3 Feature: Explainable Matching Engine (`services/matching_service.py`)

| Test ID        | Test Scenario                     | Input Data                                               | Expected Output                                        | Pattern Tested            |
| :------------- | :-------------------------------- | :------------------------------------------------------- | :----------------------------------------------------- | :------------------------ |
| `TC-MATCH-001` | Perfect match (100% skills + exp) | Candidate has all required & preferred skills, meets exp | Overall Score $\ge 95\%$, Missing skills $= []$        | Matching Algorithm        |
| `TC-MATCH-002` | Zero match (0% matching skills)   | Candidate skills completely disjoint from job skills     | Overall Score $< 20\%$, Matched skills $= []$          | Matching Algorithm        |
| `TC-MATCH-003` | Partial match with missing skills | Matches 3/5 required skills, missing 2                   | Score $\approx 60\%$, missing skills accurately listed | Explainability Payload    |
| `TC-MATCH-004` | Experience under-qualification    | Job requires 5 years, candidate has 2 years              | Experience score proportional ($40\%$), note generated | Experience Compatibility  |
| `TC-MATCH-005` | Determinism & idempotence         | Same candidate & job evaluated 10 times                  | Identical score and breakdown every iteration          | Pure Function Determinism |

---

### 3.4 Feature: Job Management & Search (`/api/jobs`)

| Test ID      | Test Scenario                          | Input Data                                       | Expected Output                                         | Pattern Tested       |
| :----------- | :------------------------------------- | :----------------------------------------------- | :------------------------------------------------------ | :------------------- |
| `TC-JOB-001` | Recruiter creates active job           | Valid job payload with required/preferred skills | HTTP 201, Job & JobSkills saved in DB                   | Repository + Service |
| `TC-JOB-002` | Candidate searches jobs by keyword     | Query `?search=React`                            | HTTP 200, Only matching React jobs returned             | Query Filtering      |
| `TC-JOB-003` | Filter jobs by employment type         | Query `?employment_type=Remote`                  | HTTP 200, Remote jobs returned                          | Specification Filter |
| `TC-JOB-004` | Recruiter updates job status to closed | `PATCH /api/jobs/:id` with `status="closed"`     | HTTP 200, Job status updated, hidden from public search | State Lifecycle      |

---

### 3.5 Feature: Application Lifecycle State Machine (`/api/applications`)

| Test ID      | Test Scenario                        | Input Data                                               | Expected Output                                                          | Pattern Tested           |
| :----------- | :----------------------------------- | :------------------------------------------------------- | :----------------------------------------------------------------------- | :----------------------- |
| `TC-APP-001` | Candidate applies for active job     | Valid `job_id` and `resume_id`                           | HTTP 201, Application created (`status='applied'`), Match snapshot saved | State Machine + Snapshot |
| `TC-APP-002` | Prevent duplicate application        | Candidate applies to same job twice                      | HTTP 400, `DUPLICATE_APPLICATION`                                        | Integrity Constraint     |
| `TC-APP-003` | Recruiter transitions to Shortlisted | `PATCH /api/applications/:id/status` $\to$ `shortlisted` | HTTP 200, Status updated, recruiter notes saved                          | State Transition Rule    |
| `TC-APP-004` | Invalid state transition prevention  | Transition from `hired` back to `applied`                | HTTP 400, `INVALID_STATE_TRANSITION`                                     | State Machine Rule       |
| `TC-APP-005` | Candidate views own application list | `GET /api/applications/me`                               | HTTP 200, List of candidate's submissions with stages                    | RBAC Query               |

---

## 4. Concrete Pytest Test Case Implementations

### 4.1 Sample Test: Matching Engine Mathematical Verification (`tests/unit/test_matching_engine.py`)

```python
import pytest
from app.services.matching_service import MatchingService
from app.services.skill_extractor import SkillExtractor

class TestMatchingEngine:
    @pytest.fixture
    def service(self):
        extractor = SkillExtractor()
        return MatchingService(skill_extractor=extractor)

    def test_calculate_skill_score_exact_match(self, service):
        candidate_skills = ["React", "TypeScript", "Node.js", "PostgreSQL"]
        required_skills = ["React", "TypeScript"]
        preferred_skills = ["Node.js", "PostgreSQL"]

        score, matched, missing = service.compute_skill_alignment(
            candidate_skills=candidate_skills,
            required_skills=required_skills,
            preferred_skills=preferred_skills
        )

        assert score == 100.0
        assert len(matched) == 4
        assert len(missing) == 0

    def test_calculate_skill_score_partial_missing(self, service):
        candidate_skills = ["React", "CSS"]
        required_skills = ["React", "TypeScript", "Node.js"]
        preferred_skills = ["Docker"]

        score, matched, missing = service.compute_skill_alignment(
            candidate_skills=candidate_skills,
            required_skills=required_skills,
            preferred_skills=preferred_skills
        )

        # 1 out of 3 required matched (33.3% * 0.75 = 25%)
        assert score < 50.0
        assert "React" in [m["name"] for m in matched]
        assert "TypeScript" in [m["name"] for m in missing]
        assert "Node.js" in [m["name"] for m in missing]

    def test_experience_scoring(self, service):
        # Meets requirement
        assert service.compute_experience_score(candidate_years=4.0, required_years=3.0) == 100.0
        # Half requirement
        assert service.compute_experience_score(candidate_years=2.0, required_years=4.0) == 50.0
        # Zero requirement baseline
        assert service.compute_experience_score(candidate_years=1.0, required_years=0.0) == 100.0
```

---

### 4.2 Sample Test: End-to-End API Integration (`tests/api/test_auth_api.py`)

```python
import pytest
from fastapi.testclient import TestClient

def test_register_and_login_flow(client: TestClient):
    # 1. Register candidate
    reg_payload = {
        "email": "test.engineer@example.com",
        "password": "SecurePassword123!",
        "full_name": "Test Engineer",
        "role": "candidate"
    }
    reg_res = client.post("/api/auth/register", json=reg_payload)
    assert reg_res.status_code == 201
    reg_data = reg_res.json()
    assert reg_data["success"] is True
    assert "access_token" in reg_data["data"]

    # 2. Login with credentials
    login_payload = {
        "email": "test.engineer@example.com",
        "password": "SecurePassword123!"
    }
    login_res = client.post("/api/auth/login", json=login_payload)
    assert login_res.status_code == 200
    token = login_res.json()["data"]["access_token"]

    # 3. Access current user profile
    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["data"]["email"] == "test.engineer@example.com"
```

---

## 5. Running the Backend Test Suite

```bash
# In backend directory with virtual environment activated:
cd backend
source venv/bin/activate

# Run all unit, integration, and API tests
pytest

# Run tests with verbose output and coverage report
pytest -v --cov=app --cov-report=term-missing

# Run specific feature test file
pytest tests/unit/test_matching_engine.py
```
