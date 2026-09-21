# Standard Domain Glossary & Technical Vocabulary - CareerMatch AI

This document establishes the **authoritative glossary and precise terminology** used throughout the **CareerMatch AI** codebase, documentation, API schemas, and academic project defense. All developers and evaluators should use these exact terms to maintain semantic consistency.

---

## 1. Domain & Recruitment Terminology (HR Tech & ATS)

| Term                                | Exact Definition & Context                                                                                                                                   |
| :---------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Candidate**                       | An authenticated end-user seeking employment who uploads resumes, reviews job matches, and applies for open positions.                                       |
| **Recruiter**                       | An authenticated organizational user who publishes job postings, reviews candidate match scores, and manages applicant lifecycle stages.                     |
| **Admin**                           | A privileged administrative user with global governance over users, roles, jobs, and platform metrics.                                                       |
| **Job Posting**                     | A structured opportunity listing comprising title, company, description, required skills, preferred skills, experience range, location, and salary.          |
| **Job Status**                      | The lifecycle state of a job opening: `draft` (unpublished), `active` (open for applications), or `closed` (archived/filled).                                |
| **Required Skill**                  | A mandatory technical or functional competency without which a candidate cannot fulfill the core responsibilities ($75\%$ weight in skill score).            |
| **Preferred Skill**                 | A secondary/nice-to-have competency that boosts candidate qualification but is not strictly mandatory ($25\%$ weight in skill score).                        |
| **Application Lifecycle**           | The sequential evaluation stage of a candidate's submission: `applied` $\to$ `under_review` $\to$ `shortlisted` $\to$ `hired` (or `rejected` / `withdrawn`). |
| **Applicant Tracking System (ATS)** | Software that manages the recruitment pipeline from candidate ingestion to hiring decision.                                                                  |
| **Skill Gap**                       | The difference set between a job’s required skills and a candidate’s detected competencies ($R \setminus C$).                                                |
| **Experience Compatibility**        | A metric evaluating candidate years of experience against the minimum threshold stipulated by a job posting.                                                 |

---

## 2. Artificial Intelligence, NLP & Matching Terminology

| Term                                                   | Exact Definition & Context                                                                                                                                             |
| :----------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Natural Language Processing (NLP)**                  | Computational subfield focused on reading, deciphering, and extracting structured meaning from human-written text in PDF resumes.                                      |
| **Information Extraction (IE)**                        | The automated process of parsing unstructured resume text into discrete entities (Contact, Skills, Education, Work History).                                           |
| **Skill Taxonomy**                                     | A curated hierarchical vocabulary of technical skills organized by domain (Frontend, Backend, DevOps, Database, AI/ML) with standardized canonical keys.               |
| **Canonical Skill**                                    | The single standardized naming convention for a competency (e.g., `PostgreSQL` is the canonical key for `Postgres`, `PostgreSQL DB`, `PSQL`).                          |
| **Synonym / Alias Mapping**                            | The dictionary mapping table that transforms varied text representations (`React.js`, `ReactJS`, `react`) to their canonical form (`React`).                           |
| **TF-IDF (Term Frequency-Inverse Document Frequency)** | A statistical vector weighting technique measuring how important a word is to a resume relative to the overall corpus of job descriptions.                             |
| **Vector Space Model (VSM)**                           | An algebraic representation where documents (resumes and jobs) are projected as numerical vectors in multidimensional space.                                           |
| **Cosine Similarity**                                  | The cosine of the angle between two multi-dimensional vectors, measuring the contextual and semantic similarity between resume text and job specifications.            |
| **Explainable AI (XAI)**                               | AI systems that provide transparent, auditable rationales for their outputs (e.g. displaying exact matched skills and missing criteria rather than a black-box score). |
| **Composite Match Score**                              | The weighted multi-criteria score ($S_{\text{total}} \in [0, 100]$) combining Skill Score ($60\%$), Experience Score ($25\%$), and Semantic Cosine Score ($15\%$).     |
| **Deterministic Scoring**                              | An algorithm that guarantees identical outputs for identical inputs without random variance or stochastic drift.                                                       |

---

## 3. Architecture & Software Engineering Design Patterns

| Term                                   | Exact Definition & Context                                                                                                                                   |
| :------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Feature-Driven Development (FDD)**   | A software engineering methodology organizing codebases into self-contained vertical feature slices (`auth`, `resumes`, `jobs`, `matching`, `applications`). |
| **Modular Monolith**                   | A software architecture where all submodules share a unified runtime and database while maintaining strict internal structural boundaries.                   |
| **Repository Pattern**                 | A design pattern that abstracts data persistence and database queries away from business domain logic.                                                       |
| **Service Layer Pattern**              | A boundary layer that encapsulates domain business rules, orchestration, and algorithms away from HTTP controllers.                                          |
| **Dependency Injection (DI)**          | A design pattern where components receive their dependencies from an external injector (FastAPI `Depends`) rather than creating them internally.             |
| **Data Transfer Object (DTO)**         | Objects (Pydantic schemas and TypeScript interfaces) that define and validate data formats crossing architectural boundaries.                                |
| **Strategy Pattern**                   | A behavioral pattern enabling pluggable algorithms (e.g. PDF parsing strategies or scoring formulas) to be swapped interchangeably.                          |
| **State Machine Pattern**              | A finite state automaton that enforces valid transition paths for application lifecycle states.                                                              |
| **Compound Components**                | A frontend React pattern where parent and child components collaborate declaratively (e.g. `Modal.Header`, `Modal.Body`, `Modal.Footer`).                    |
| **Container / Presentational Pattern** | Separating components into stateful/data-fetching containers and pure, stateless visual presentation components.                                             |

---

## 4. Backend & Security Terminology

| Term                                             | Exact Definition & Context                                                                                              |
| :----------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| **FastAPI**                                      | Modern, high-performance asynchronous web framework for Python based on standard Python type hints and Starlette.       |
| **Pydantic v2**                                  | High-speed data validation and parsing library powered by Rust core.                                                    |
| **SQLAlchemy ORM**                               | Object-Relational Mapper translating Python class objects into SQL queries across SQLite and PostgreSQL.                |
| **JSON Web Token (JWT)**                         | Compact, URL-safe means of representing claims securely between two parties, signed with HMAC-SHA256 (`HS256`).         |
| **Bcrypt**                                       | An adaptive cryptographic key derivation function used for salting and hashing user passwords securely.                 |
| **Role-Based Access Control (RBAC)**             | Authorization mechanism restricting system operations based on assigned user roles (`candidate`, `recruiter`, `admin`). |
| **CORS (Cross-Origin Resource Sharing)**         | Browser security policy governing HTTP API requests initiated from a distinct frontend domain/port.                     |
| **ASGI (Asynchronous Server Gateway Interface)** | Modern Python standard for asynchronous web servers (e.g. Uvicorn) supporting async/await concurrency.                  |
| **Database Normalization (3NF)**                 | Organizing relational database tables to eliminate redundant data and maintain referential integrity.                   |

---

## 5. Frontend & UI/UX Terminology

| Term                              | Exact Definition & Context                                                                                                                                            |
| :-------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Single Page Application (SPA)** | Web application that loads a single HTML page and dynamically updates content without full-page reloads.                                                              |
| **Vite**                          | Next-generation frontend tooling providing lightning-fast Hot Module Replacement (HMR) and optimized Rollup bundling.                                                 |
| **Tailwind CSS**                  | Utility-first CSS framework enabling consistent, tokenized visual design without writing raw CSS classes.                                                             |
| **Design Tokens**                 | Semantic visual values (colors, spacing scale, typography, shadows, border radii) stored as reusable design constants.                                                |
| **Skeleton Loader**               | Placeholder wireframe animations displayed while asynchronous API data is in a loading state.                                                                         |
| **Match Score Dial**              | Circular radial progress indicator displaying the calculated match percentage with semantic color thresholds ($>80\%$ Emerald, $50-79\%$ Indigo, $<50\%$ Amber/Rose). |
| **Status Stepper**                | Visual linear pipeline illustrating the progression of a candidate's job application stage.                                                                           |

---

## 6. Testing & Quality Assurance Terminology

| Term                         | Exact Definition & Context                                                                                                            |
| :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ |
| **Arrange-Act-Assert (AAA)** | Standard 3-phase unit testing structure: (1) Setup context, (2) Execute target method, (3) Verify expectations.                       |
| **Pytest Fixture**           | Reusable, modular test setup function providing isolated resources (e.g., in-memory DB sessions, mock tokens).                        |
| **FastAPI TestClient**       | Synchronous test wrapper built on HTTPX allowing rapid execution of API endpoint integration tests without starting a network server. |
| **Code Coverage**            | Quantitative metric measuring the percentage of backend source code executed during automated test runs (`pytest-cov`).               |
| **Test Double / Mock**       | Simulated objects used to replace external dependencies (file systems, remote APIs) during testing.                                   |
