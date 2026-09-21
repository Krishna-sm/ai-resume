# Production Deployment Guide: CareerMatch AI

This guide details the steps to deploy the **CareerMatch AI** full-stack system to production.

---

## 1. System Architecture

```mermaid
graph TD
    Client[Browser / Client] -->|HTTPS :443| CDN[Vercel / Cloudflare / Nginx]
    CDN -->|Static SPA Assets| ReactApp[React 19 + Tailwind v4]
    Client -->|REST API :8000| FastAPI[FastAPI Backend - Uvicorn]
    FastAPI -->|NLP Engine| PyPDF[PyPDF & Skill Matcher]
    FastAPI -->|SQL Queries| Postgres[(PostgreSQL Database)]
    FastAPI -->|Encrypted Resumes| DiskStorage[(Persistent Volume)]
```

---

## 2. Docker & Container Deployment (Recommended)

### Production Docker Compose

Launch all services (PostgreSQL, Backend API, and Nginx SPA) in an isolated network:

```bash
# 1. Clone repo
git clone https://github.com/Krishna-sm/ai-resume.git
cd ai-resume

# 2. Configure environment variables
cp .env.example .env

# 3. Launch full-stack production containers
docker compose -f docker-compose.prod.yml up -d --build
```

### Health Checks

- **Backend API Health**: `http://localhost/api/health`
- **Frontend SPA**: `http://localhost`

---

## 3. Cloud Provider Deployments

### Option A: Render / Railway / Fly.io (Backend)

1. **Source**: Connect repository `Krishna-sm/ai-resume`.
2. **Root Directory**: `backend`
3. **Environment**: `Docker` or `Python 3.9`
4. **Build Command**: `pip install -r requirements.txt`
5. **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2`
6. **Required Environment Variables**:
   - `DATABASE_URL`: Your PostgreSQL connection string.
   - `SECRET_KEY`: A cryptographically secure 64-character random string.
   - `CORS_ORIGINS`: Your production frontend URL (e.g., `https://careermatch.ai`).

### Option B: Vercel / Netlify (Frontend)

1. **Source**: Connect repository `Krishna-sm/ai-resume`.
2. **Framework Preset**: `Vite`
3. **Root Directory**: `frontend`
4. **Build Command**: `npm run build`
5. **Output Directory**: `dist`
6. **Rewrites / SPA Routing**: Configured via `vercel.json` and `public/_redirects`.

---

## 4. Continuous Integration & CD Pipelines

GitHub Actions workflows are pre-configured:

- **CI (`.github/workflows/ci.yml`)**:
  - Automatically runs on pull requests and pushes to `main`.
  - Runs **Backend CI**: Python setup, dependency cache, and 13+ `pytest` unit/integration test cases with coverage.
  - Runs **Frontend CI**: Node.js setup, Prettier verification (`npm run format:check`), TypeScript type verification (`tsc -b`), and production bundling (`vite build`).
- **CD (`.github/workflows/deploy.yml`)**:
  - Builds multi-stage Docker containers and triggers production webhook rollouts.
