# MCA Project Viva Voce & Defense Guide - CareerMatch AI

This guide contains essential technical questions, architectural rationales, and algorithmic explanations for the **CareerMatch AI** academic project defense.

---

## 1. System Overview & Problem Defense

### Q1: What is CareerMatch AI and what problem does it solve?

**Answer**: CareerMatch AI is an explainable AI-assisted resume analyzer and job matching platform. Traditional Applicant Tracking Systems (ATS) act as "black-box" keyword filters that discard qualified candidates due to minor phrasing differences and offer zero diagnostic feedback. CareerMatch AI parses unstructured PDF resumes into structured competency entities, applies taxonomy-driven skill normalization, and computes transparent match scores detailing matched skills, missing skills, and experience compatibility.

### Q2: Why did you choose a Modular Monolith architecture over Microservices?

**Answer**: For an MCA project and small-to-medium enterprise workloads, a Modular Monolith provides:

1. **Zero Network Latency** between services (in-process function calls vs HTTP/gRPC overhead).
2. **ACID Transaction Guarantees** across relational tables (User, Resume, Job, Application) without complex distributed sagas.
3. **Operational Simplicity**: Single build and deployment pipeline with lower hosting costs.
4. **Clean Boundaries**: Strict separation of concerns (`core/`, `api/`, `services/`, `repositories/`) allows easy extraction into microservices if scaling demands it.

---

## 2. AI & Natural Language Processing (NLP)

### Q3: What NLP techniques are used in the resume parsing pipeline?

**Answer**:

1. **Document Ingestion**: Byte-stream extraction via `PyPDF` / `pdfplumber` to extract raw textual tokens.
2. **Regex & Entity Heuristics**: Multi-pattern extraction for standard entities (Email via RFC 5322 regex, phone numbers, GitHub/LinkedIn URLs, graduation years).
3. **Structural Section Segmentation**: Header keyword matching (`EXPERIENCE`, `EDUCATION`, `SKILLS`, `PROJECTS`) to isolate contextual text blocks.
4. **Skill Extraction & Normalization**: An n-gram tokenizer matched against a canonical tech taxonomy containing aliases and canonical representations (e.g. `JS` / `ES6` $\to$ `JavaScript`, `Postgres` $\to$ `PostgreSQL`).

### Q4: Why did you not train a Deep Learning Large Language Model (LLM) from scratch?

**Answer**:

1. **Compute & Data Constraint**: Training an LLM requires millions of labeled resumes and massive GPU clusters.
2. **Hallucination & Non-Determinism**: Generative LLMs can hallucinate qualifications or produce fluctuating match scores across runs.
3. **Explainability**: Our hybrid statistical model (Skill Taxonomy + TF-IDF Cosine Similarity) is 100% deterministic, transparent, and explainable in an academic viva.
4. **Latency & Cost**: Zero API token costs and sub-50ms execution latency.

---

## 3. The Matching Algorithm & Explainability (XAI)

### Q5: How is the Match Score mathematically calculated?

**Answer**: The composite match score $S_{\text{total}} \in [0, 100]$ uses a multi-factor formula:
$$S_{\text{total}} = 0.60 \cdot S_{\text{skill}} + 0.25 \cdot S_{\text{exp}} + 0.15 \cdot S_{\text{cosine}}$$

Where:

1. **Skill Component ($S_{\text{skill}}$)**:
   $$S_{\text{skill}} = \left( 0.75 \times \frac{|C \cap R|}{|R|} + 0.25 \times \frac{|C \cap P|}{\max(|P|, 1)} \right) \times 100$$
   ($C$: Candidate skills, $R$: Required job skills, $P$: Preferred job skills).
2. **Experience Component ($S_{\text{exp}}$)**:
   $$S_{\text{exp}} = \min\left(100, \frac{\text{Candidate Exp Years}}{\max(\text{Job Min Exp Years}, 1)} \times 100\right)$$
3. **Semantic Cosine Component ($S_{\text{cosine}}$)**:
   $$S_{\text{cosine}} = \max\left(0, \cos(\vec{v}_{\text{resume}}, \vec{v}_{\text{job}})\right) \times 100$$
   computed using Scikit-Learn TF-IDF vectorization.

### Q6: What makes the matching system "Explainable"?

**Answer**: Instead of merely displaying an arbitrary number (e.g. "82%"), the system returns an explainability payload:

- **Exact Matched Skills**: Visualized as green badges (e.g. React, TypeScript, Python).
- **Missing Required/Preferred Skills**: Highlighted in amber/rose for candidate self-improvement.
- **Experience Evaluation**: Exact comparison of detected years vs required years.
- **Natural Language Rationale**: Deterministic diagnostic summary (e.g. _"Matches 4/4 required skills, meets experience bar, missing Docker preferred skill"_).

---

## 4. Backend & Database Architecture

### Q7: Why did you use FastAPI over Django or Flask?

**Answer**:

1. **Asynchronous Concurrency**: Built on Starlette and `asyncio`, handling high I/O concurrency.
2. **Automatic Schema & Validation**: Native integration with Pydantic v2 ensures strict request/response data integrity.
3. **Automatic OpenAPI/Swagger Docs**: Zero-effort interactive API documentation at `/docs`.
4. **Performance**: Comparable to Node.js and Go benchmarks while retaining Python's rich AI/ML ecosystem.

### Q8: How is database integrity and security ensured?

**Answer**:

- **ORM & Injection Prevention**: SQLAlchemy with parameterized queries prevents SQL injection.
- **Password Hashing**: Passlib with `bcrypt` (adaptive work factor salt).
- **Stateless Authentication**: JWT tokens with HMAC-SHA256 signature and expiration timestamps.
- **Role-Based Access Control (RBAC)**: Custom FastAPI dependencies (`get_current_active_user`, `require_role("recruiter")`).
- **Relational Integrity**: Foreign key constraints, cascading deletes where appropriate, and unique indexing on emails and applications.

---

## 5. Frontend & UI/UX

### Q9: Why React with TypeScript and Vite instead of vanilla JavaScript?

**Answer**:

- **Type Safety**: TypeScript contracts eliminate runtime `undefined` errors and align frontend interfaces directly with FastAPI Pydantic schemas.
- **Build Performance**: Vite leverages esbuild (Go-based) for lightning-fast Hot Module Replacement (HMR) and optimized Rollup production bundles.
- **Component Architecture**: Reusable UI components (Modals, Badges, StatCards, ProgressBars) promote DRY principles.

### Q10: How are asynchronous API states handled in the UI?

**Answer**: Every asynchronous view implements the 4 essential states:

1. **Loading State**: Skeleton loaders matching the layout structure.
2. **Success State**: Rich data tables, cards, and interactive charts.
3. **Empty State**: Clear icons and actionable call-to-action prompts (e.g. "No applications found. Explore recommended jobs").
4. **Error State**: Non-blocking toast notifications and retry buttons without crashing the view.
