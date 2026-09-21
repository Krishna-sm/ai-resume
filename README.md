# CareerMatch AI 🚀

### AI-Assisted Resume Analyzer & Intelligent Job Matching Platform

[![Python](https://img.shields.io/badge/Python-3.9%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19%20%7C%20TypeScript-61DAFB.svg)](https://reactjs.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v3-38B2AC.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**CareerMatch AI** is a full-stack, production-grade web application that automates resume analysis and delivers transparent, explainable AI-driven job matching. Designed for candidates seeking data-backed job discovery and recruiters needing an auditable, high-precision candidate evaluation pipeline.

---

## 📑 Documentation Index

| Document                                                                         | Description                                                                                   |
| :------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| 📖 [**Project Report (21 Sections)**](docs/PROJECT_REPORT.md)                    | Complete MCA-level academic project report and technical dissertation.                        |
| 📐 [**System Diagrams (Mermaid)**](docs/DIAGRAMS.md)                             | Architecture, ERD, DFD (Level 0 & 1), Use Case, Sequence, and Deployment diagrams.            |
| 🏗️ [**Feature-Driven Architecture & Design Patterns**](docs/DESIGN_PATTERNS.md)  | FDD pattern, directory structure, GoF & architectural design patterns for frontend & backend. |
| 🧪 [**Backend Testing Strategy & Test Patterns**](docs/BACKEND_TEST_PATTERNS.md) | Pytest test suite architecture, AAA pattern, test case matrix & unit/integration code.        |
| 💸 [**100% Free Outsource Resources Guide**](docs/OUTSOURCE_RESOURCES.md)        | Zero-cost stack guide (Neon, Vercel, Render, Supabase, Scikit-Learn local AI).                |
| 📖 [**Domain Glossary & Vocabulary Guide**](docs/VOCABULARY.md)                  | Authoritative reference for exact terms (ATS, NLP, FDD, XAI, Cosine Similarity, RBAC).        |
| 🔌 [**REST API Documentation**](docs/API_DOCUMENTATION.md)                       | Comprehensive API endpoint reference, request/response models, and auth specs.                |
| 🎓 [**Viva Preparation Guide**](docs/VIVA_PREPARATION.md)                        | Top 25 viva questions and answers on NLP, architecture, and matching algorithms.              |

---

## ✨ Key Features

### 👤 For Candidates

- 📄 **Smart PDF Resume Parsing**: Ingests multi-page PDF resumes and automatically extracts contact details, skills, education, and work history.
- 🎯 **Explainable Match Scores**: View transparent match percentages for job openings with clear breakdowns of **Matched Skills**, **Missing Skills**, and **Experience Compatibility**.
- 💡 **Personalized Recommendations**: Deterministic recommendation engine suggesting high-affinity positions.
- 📊 **Application Lifecycle Tracker**: Real-time status pipeline tracking applications from `Applied` $\to$ `Under Review` $\to$ `Shortlisted` $\to$ `Hired`.

### 🏢 For Recruiters & Admins

- 📝 **Job Posting Management**: Create, edit, and manage job listings with fine-grained required and preferred skill sets.
- 🏆 **Ranked Applicant Evaluation**: View candidate pools sorted by explainable AI match scores.
- 🔍 **Candidate Profile & Resume Viewer**: Inspect parsed profiles, extracted skills, and original PDF files.
- 📈 **Recruitment Dashboard & Analytics**: Visual metrics on applicant flow, stage conversion, and talent distribution.

---

## 🛠️ Technology Stack

```
Frontend:
├── React 19 + TypeScript + Vite
├── Tailwind CSS (Custom Minimal Design System)
├── Lucide React (Icons)
├── Axios + TanStack Query / React Router

Backend:
├── Python 3.9+ + FastAPI
├── Pydantic v2 (Validation & Schemas)
├── SQLAlchemy ORM (SQLite / PostgreSQL)
├── Passlib (bcrypt) + Python-Jose (JWT)
├── PyPDF (Text Stream Extraction)
└── Scikit-Learn (TF-IDF Vectorizer & Cosine Similarity)
```

---

## 🏗️ System Architecture

```
[ Frontend: React 19 + TypeScript + Vite ]
                   │
                   ▼ (HTTPS REST API / JSON)
[ API Layer: FastAPI + JWT Auth + CORS ]
                   │
                   ▼
[ Service Layer: Auth / Resume / Job / Match / Analytics ]
       │                                     │
       ▼                                     ▼
[ AI/NLP: PyPDF + Scikit-Learn ]    [ ORM: SQLAlchemy ]
                                             │
                                             ▼
                                    [ SQLite / PostgreSQL ]
```

---

## 🚀 Quick Start Guide (Single-Command Run)

### Prerequisites

- **Node.js**: v18+ and `npm`
- **Python**: 3.9+ and `pip`

---

### ⚡ Option 1: Run Full-Stack with Single Command

```bash
# 1. Install root dependencies (concurrently)
npm install

# 2. Setup backend virtualenv & install dependencies
cd backend && python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt && python seed_data.py && cd ..

# 3. Setup frontend dependencies
cd frontend && npm install && cd ..

# 4. Run BOTH Backend & Frontend concurrently with a single command:
npm run dev
```

- **Frontend**: **`http://localhost:5173`**
- **Backend**: **`http://localhost:8000`**
- **Swagger Docs**: **`http://localhost:8000/docs`**

---

### 🐳 Option 2: Docker Compose for PostgreSQL Database

If you wish to use PostgreSQL instead of the default zero-config SQLite:

```bash
# Start PostgreSQL (port 5432) and Adminer Web GUI (port 8080)
npm run db:up

# Stop Docker containers
npm run db:down
```

---

### 🛠️ Individual Commands Reference

| Command                  | Action                                                             |
| :----------------------- | :----------------------------------------------------------------- |
| `npm run dev`            | **Runs both FastAPI and Vite concurrently in parallel**            |
| `npm run dev:backend`    | Runs only the FastAPI backend server on `:8000`                    |
| `npm run dev:frontend`   | Runs only the Vite React frontend server on `:5173`                |
| `npm run seed`           | Seeds database with demo candidate profiles, parsed resumes & jobs |
| `npm run test:backend`   | Executes Pytest backend automated test suite                       |
| `npm run build:frontend` | Builds production bundle for frontend                              |
| `npm run db:up`          | Starts local Docker Compose PostgreSQL & Adminer                   |

---

## 🔑 Demo Credentials

| Role                           | Email                         | Password        |
| :----------------------------- | :---------------------------- | :-------------- |
| **Candidate** (Full Stack Dev) | `candidate@careermatch.ai`    | `Candidate123!` |
| **Candidate** (Data Scientist) | `data.science@careermatch.ai` | `Candidate123!` |
| **Recruiter** (Tech Talent)    | `recruiter@careermatch.ai`    | `Recruiter123!` |

---

## 🧠 Explainable Matching Algorithm

The matching engine computes a composite score $S_{\text{total}} \in [0, 100]$:

$$S_{\text{total}} = 0.60 \cdot S_{\text{skill}} + 0.25 \cdot S_{\text{exp}} + 0.15 \cdot S_{\text{cosine}}$$

- **Skill Compatibility ($S_{\text{skill}}$)**: Evaluates overlap with required and preferred skills using taxonomy normalization.
- **Experience Compatibility ($S_{\text{exp}}$)**: Computes candidate experience relative to minimum job criteria.
- **Semantic Alignment ($S_{\text{cosine}}$)**: Evaluates TF-IDF vector cosine similarity between resume context and job specifications.

---

## 📜 Academic Compliance

This project satisfies all requirements for Master of Computer Applications (MCA) capstone submissions:

- Modular Monolith Architecture
- 100% Deterministic & Explainable AI (No black-box hallucination)
- Relational 3NF Database Normalization
- Complete UML/Mermaid Diagrams & Testing Suite

---

## 📄 License

This project is licensed under the MIT License.
