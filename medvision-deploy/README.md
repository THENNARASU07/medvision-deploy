# MedVision AI Pro 2.0
## Clinical Documentation Intelligence System

> ⚠️ **PROTOTYPE / DEMO ONLY** — All outputs are AI-generated simulations.  
> **NOT for clinical use. Not a medical device.**

---

## 📁 Project Structure

```
medvision-deploy/
├── backend/                  # Python FastAPI backend
│   ├── app/
│   │   ├── main.py           # FastAPI app entry
│   │   ├── config.py         # Pydantic settings
│   │   ├── routers/          # API route handlers
│   │   │   ├── analysis.py   # Text QA analysis
│   │   │   ├── image.py      # Image analysis (simulated)
│   │   │   ├── history.py    # Record history
│   │   │   └── health.py     # Health check
│   │   ├── models/
│   │   │   ├── schemas.py    # Pydantic request/response models
│   │   │   └── database.py   # SQLAlchemy ORM + SQLite/Postgres
│   │   ├── services/
│   │   │   └── ai_service.py # OpenAI / Anthropic integration
│   │   └── ml/
│   │       └── scoring.py    # Rule engine + ML scoring placeholder
│   ├── server.py             # Dev runner
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── railway.toml          # Railway deployment
│   ├── .env.template         # Env var template
│   └── .env.sample           # Sample values
│
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx           # Router
│   │   ├── main.jsx          # Entry
│   │   ├── pages/            # Dashboard, TextAnalysis, ImageAnalysis, History, Demo
│   │   ├── components/       # Layout, ResultPanels
│   │   ├── utils/api.js      # Axios API client
│   │   └── styles/global.css # Design system
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json           # Vercel deployment
│   ├── Dockerfile
│   └── nginx.conf
│
├── render.yaml               # Render.com full-stack deployment
├── docker-compose.yml        # Local Docker dev
└── .github/workflows/ci.yml  # GitHub Actions CI
```

---

## 🚀 Quick Start (Local Dev)

### 1. Backend

```bash
cd backend
cp .env.sample .env
# Edit .env — add your OPENAI_API_KEY

pip install -r requirements.txt
python server.py
# API available at http://localhost:8000
# Swagger docs at http://localhost:8000/api/docs
```

### 2. Frontend

```bash
cd frontend
cp .env.sample .env
npm install
npm run dev
# App available at http://localhost:3000
```

### 3. Docker (all-in-one)

```bash
# From project root
cp backend/.env.sample backend/.env
# Edit backend/.env

docker-compose up --build
# App: http://localhost:3000
# API: http://localhost:8000
```

---

## ☁️ Cloud Deployment

### Render.com (Recommended — full stack free tier)

1. Connect GitHub repo to Render
2. Render will detect `render.yaml` and set up both services + Postgres
3. Set `OPENAI_API_KEY` in Render dashboard environment variables
4. Deploy

### Railway (Backend only)

```bash
cd backend
railway login
railway init
railway up
# Set env vars in Railway dashboard
```

### Vercel (Frontend only)

```bash
cd frontend
vercel deploy
# Set VITE_API_BASE_URL to your backend URL
```

---

## 🔑 Environment Variables

| Variable             | Required | Default            | Description |
|----------------------|----------|--------------------|-------------|
| `AI_PROVIDER`        | Yes      | `openai`           | `openai` or `anthropic` |
| `AI_MODEL`           | Yes      | `gpt-4o`           | Model name |
| `OPENAI_API_KEY`     | *        | —                  | Required if using OpenAI |
| `ANTHROPIC_API_KEY`  | *        | —                  | Required if using Anthropic |
| `DATABASE_URL`       | No       | SQLite local       | Postgres URL for production |
| `ALLOWED_ORIGINS`    | No       | `localhost:3000`   | Comma-separated CORS origins |
| `SECRET_KEY`         | Yes (prod)| change-me         | App secret |

---

## 🏗️ Architecture

```
React Frontend (Vite)
        ↓ REST API
FastAPI Backend
   ├── Rule Engine (ML scoring)      ← ml/scoring.py
   ├── AI Service (OpenAI/Anthropic) ← services/ai_service.py
   │     └── MedVision AI Pro 2.0 System Prompt
   │           └── 9-block JSON schema
   └── Database (SQLite / Postgres)
```

### Pro 2.0 AI Schema (9 blocks)

1. `critical_issues[]` — Severity-tagged critical errors with auto-fix
2. `rule_violations[]` — Guideline violations with auto-fix
3. `improvement_suggestions[]` — Documentation improvements
4. `compliance_score` — 4-dimension scoring
5. `structured_impression` — Guideline-aligned impression text
6. `ai_staging_assistant` — TNM staging when oncologic
7. `risk_escalation_engine` — Malignancy risk % + escalation flag
8. `dynamic_triage_timer` — Urgency level + follow-up window
9. `ai_clinical_justification_block` — Reasoning + findings
10. `model_confidence` — Confidence % + alerts

---

## 📡 API Endpoints

| Method | Endpoint              | Description |
|--------|-----------------------|-------------|
| GET    | `/api/health`         | Health check |
| POST   | `/api/analysis/text`  | Text QA analysis |
| POST   | `/api/image/analyze`  | Image analysis (simulated) |
| POST   | `/api/image/demo`     | CT Chest demo scenario |
| GET    | `/api/history`        | Analysis history |
| DELETE | `/api/history/{id}`   | Delete record |

Full Swagger UI: `/api/docs`

---

## ⚠️ Disclaimer

This system is a **prototype simulator** for documentation and testing purposes only.  
It does **not** constitute a medical device, clinical decision support system, or diagnostic tool.  
All AI outputs are simulated and must not be used for patient care.

---

*MedVision AI Pro 2.0 · Built with FastAPI + React + OpenAI/Anthropic*
