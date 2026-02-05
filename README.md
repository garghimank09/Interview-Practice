<<<<<<< HEAD
# Smart Interview Preparation Platform (AI Coach)

Production-ready full-stack web app: React frontend + FastAPI backend + PostgreSQL + AI (question generation, answer evaluation, skill gap analysis).

## Project structure

```
backend/                # Python FastAPI backend (run from here)
  web/                  # App package (api, core, models, repositories, services, ai_engine)
  alembic/              # DB migrations
  requirements.txt
  .env.example → .env   # Copy and set DATABASE_URL, JWT_SECRET_KEY, OPENAI_API_KEY

frontend/               # React (Vite) app
  src/                  # Pages, components, api client, auth context
```

## Quick start

**Backend** (from project root):
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
copy .env.example .env   # Edit .env with your DB and keys
alembic upgrade head
uvicorn web.main:app --reload
```
→ API: **http://localhost:8000/api/v1**

**Frontend** (from project root):
```bash
cd frontend
npm install
npm run dev
```
→ App: **http://localhost:5173**

See **backend/README.md** and **frontend/README.md** for detailed setup.

## Tech stack

- **Backend**: Python, FastAPI, SQLAlchemy 2 (async), Alembic, JWT. Clean Architecture; AI in `web/ai_engine`.
- **Frontend**: React, Vite, Tailwind, Axios, React Router, Recharts. JWT in localStorage.
- **Database**: PostgreSQL, UUID PKs, JSONB for AI outputs.
- **AI**: Resume parsing (pdfplumber/PyMuPDF); LLM for question gen, answer evaluation, skill gap (parameterized prompts; explainable scoring).

## Features

- Auth (signup/login), Resume upload & parse, Job descriptions, Skill gap analysis, AI-generated questions, Mock sessions with answer evaluation and feedback, Dashboard with session scores (Recharts).
=======
# Interview-Practice
Interview Practice is an AI-powered platform that helps candidates prepare for technical and HR interviews. It offers mock interviews, real-time feedback, question analysis, and performance tracking to improve confidence, communication, and job readiness.
>>>>>>> fe704430c3ab977d26bf28acada6fd4e57f85c6e
