# 100% Free Outsource Resources & Cloud Stack - CareerMatch AI

This document details all **100% Free-Tier & Open-Source Outsource Resources** used by the **CareerMatch AI** project. Built specifically for college/academic submissions, this stack requires **zero paid subscriptions, zero credit card commitments, and zero paid API token fees**.

---

## 1. Summary of Free Outsource Architecture

```
[ Frontend: React 19 + Vite ] ──► Hosted on Vercel (Free Tier)
            │
            ▼ (HTTPS API)
[ Backend: FastAPI + Uvicorn ] ──► Hosted on Render / Railway (Free Web Service)
            │
            ├──► Database: Neon.tech / Supabase (Free 500MB PostgreSQL) OR Local SQLite (Free)
            ├──► PDF Storage: Local Storage / Supabase Storage (Free 1GB)
            └──► AI/NLP: Scikit-Learn + PyPDF (100% Local Free CPU execution - No LLM API Fees)
```

---

## 2. Resource Directory & Usage Guide

### 2.1 Database Resources (100% Free)

| Resource              | Free Tier Quota                                               | Role & Usage in CareerMatch AI                                                    | Setup Link                            |
| :-------------------- | :------------------------------------------------------------ | :-------------------------------------------------------------------------------- | :------------------------------------ |
| **Neon.tech**         | **0.5 GB storage**, unlimited projects, serverless compute    | Primary Cloud PostgreSQL database for production deployment.                      | [neon.tech](https://neon.tech/)       |
| **Supabase Postgres** | **500 MB storage**, 2 free active projects, direct connection | Alternative managed PostgreSQL database with built-in dashboard.                  | [supabase.com](https://supabase.com/) |
| **SQLite (Embedded)** | **Unlimited (Local disk)**                                    | Zero-configuration local database for local development and offline viva defense. | Included with Python                  |

---

### 2.2 Cloud Hosting & Compute (100% Free)

| Resource                | Free Tier Quota                                     | Role & Usage in CareerMatch AI                                              | Setup Link                                    |
| :---------------------- | :-------------------------------------------------- | :-------------------------------------------------------------------------- | :-------------------------------------------- |
| **Vercel**              | **100 GB bandwidth/month**, unlimited deployments   | Continuous deployment for the React + Vite frontend SPA with automated SSL. | [vercel.com](https://vercel.com/)             |
| **Render.com**          | **750 free compute hours/month** (Web Service tier) | Hosts the FastAPI Python backend with automatic Git push deployments.       | [render.com](https://render.com/)             |
| **Railway.app / Koyeb** | **$5 monthly free credits / 2 free micro apps**     | Alternative free backend hosting environment.                               | [koyeb.com](https://www.koyeb.com/)           |
| **GitHub Pages**        | **Unlimited static bandwidth**                      | Alternative static frontend hosting option.                                 | [pages.github.com](https://pages.github.com/) |

---

### 2.3 File & Object Storage (100% Free)

| Resource              | Free Tier Quota                                    | Role & Usage in CareerMatch AI                                                               | Setup Link                                           |
| :-------------------- | :------------------------------------------------- | :------------------------------------------------------------------------------------------- | :--------------------------------------------------- |
| **Local File System** | **Free (Local Storage)**                           | Stores uploaded PDF resumes in `uploads/resumes/` without requiring any cloud configuration. | Standard File I/O                                    |
| **Supabase Storage**  | **1 GB free file storage**, public/private buckets | Cloud bucket storage for uploaded resume PDFs if multi-device access is required.            | [supabase.com/storage](https://supabase.com/storage) |
| **Cloudinary**        | **25 GB free managed storage / credits**           | Free media and document hosting with CDN delivery.                                           | [cloudinary.com](https://cloudinary.com/)            |

---

### 2.4 AI, NLP & Machine Learning (100% Free & Local)

| Resource                     | Cost Model                        | Role & Usage in CareerMatch AI                                                           | Key Advantage                                                                       |
| :--------------------------- | :-------------------------------- | :--------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------- |
| **Scikit-Learn**             | **100% Free & Open-Source (BSD)** | TF-IDF Vectorization and Cosine Similarity calculation for semantic job-resume matching. | Runs 100% locally on CPU without API token expenses or internet dependence.         |
| **PyPDF / pypdf**            | **100% Free & Open-Source (MIT)** | Fast multi-page PDF resume text stream extraction and cleaning.                          | Zero external dependencies; zero cost.                                              |
| **Canonical Skill Taxonomy** | **100% Free Custom Rule Engine**  | Normalizes hundreds of technology synonyms (e.g. `ReactJS` $\to$ `React`).               | 100% deterministic, instant execution ($< 5\text{ms}$), fully explainable for viva. |
| **spaCy / NLTK** (Optional)  | **100% Free & Open-Source**       | Tokenization, lemmatization, and stop-word removal.                                      | Open-source Python library.                                                         |

> [!TIP]
> **Why No OpenAI / Gemini API Keys are required**:
> Using third-party LLM APIs incurs recurring costs and introduces rate limits and non-deterministic scoring. By using **Scikit-Learn + Rule-Based NLP**, CareerMatch AI provides **100% free, reproducible, and explainable scoring** that college professors and evaluators prefer for academic defenses.

---

### 2.5 Frontend Libraries & UI Assets (100% Free Open-Source)

| Resource                 | License               | Role & Usage                                                       |
| :----------------------- | :-------------------- | :----------------------------------------------------------------- |
| **Tailwind CSS**         | MIT                   | Utility-first CSS framework for custom, responsive design system.  |
| **Lucide React**         | MIT                   | Comprehensive, modern icon set (over 1,000+ sleek SVG icons).      |
| **Google Fonts** (Inter) | SIL Open Font License | Clean, modern typography designed for high-density UI readability. |
| **Axios**                | MIT                   | Promise-based HTTP client for REST API communication.              |
| **React Router v6**      | MIT                   | Client-side routing with role-based protected route wrappers.      |

---

### 2.6 Development, Testing & Version Control (100% Free)

| Resource                      | Free Tier Feature                   | Role & Usage                                                                   |
| :---------------------------- | :---------------------------------- | :----------------------------------------------------------------------------- |
| **FastAPI Swagger / OpenAPI** | Built-in Free                       | Interactive API playground and schema testing at `http://localhost:8000/docs`. |
| **Pytest & Pytest-Cov**       | Open Source                         | Automated test execution and code coverage reporting.                          |
| **GitHub**                    | Free Unlimited Public/Private Repos | Source code version control and CI/CD pipelines via GitHub Actions.            |
| **Postman / Thunder Client**  | Free Desktop App / VS Code Plugin   | Manual API validation and environment variable management.                     |

---

## 3. Step-by-Step Free Cloud Deployment Setup

### Step 1: Deploy Database on Neon.tech (Free)

1. Sign up at [neon.tech](https://neon.tech/) with your GitHub account.
2. Click **Create Project** $\to$ Name it `careermatch-ai`.
3. Copy the provided connection string:
   ```env
   DATABASE_URL=postgresql://alex:xxxxxx@ep-cool-sample.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### Step 2: Deploy Backend on Render.com (Free)

1. Sign up at [render.com](https://render.com/) with GitHub.
2. Click **New +** $\to$ **Web Service**.
3. Connect your repository and configure:
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add Environment Variables:
   - `DATABASE_URL`: _(Neon connection string from Step 1)_
   - `SECRET_KEY`: _(Random 32-character string)_
   - `ALGORITHM`: `HS256`

### Step 3: Deploy Frontend on Vercel (Free)

1. Sign up at [vercel.com](https://vercel.com/) with GitHub.
2. Click **Add New...** $\to$ **Project** $\to$ Select your repo.
3. Configure settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add Environment Variable:
   - `VITE_API_BASE_URL`: `https://your-render-backend-url.onrender.com/api`
5. Click **Deploy**. Your site will be live on `https://careermatch-ai.vercel.app`.

---

## 4. Academic Viva Justification: Why Free & Open-Source?

During your MCA project defense, use the following points when asked about resource selection:

1. **Cost Efficiency**: Total infrastructure running cost is **$0.00**, making the application viable for open educational deployment.
2. **Self-Sufficiency & Offline Capability**: The system functions completely offline using local SQLite and Scikit-Learn without depending on third-party cloud API availability.
3. **Data Privacy**: Candidate resumes and recruiter job descriptions are processed internally rather than transmitted to commercial LLM third parties.
4. **Academic Reproducibility**: Evaluators and peers can clone the repository and run it immediately using standard open-source dependencies without buying API tokens.
