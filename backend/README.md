# Smart Interview Platform – Backend

FastAPI backend for the Smart Interview Preparation Platform (AI Coach). Run from this directory.

## Setup

1. **Create venv and install dependencies**
   ```bash
   python -m venv .venv
   ```
   **Activate the venv:**
   - **PowerShell:** `& .\.venv\Scripts\Activate.ps1`  
     (If you get an execution policy error: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`)
   - **CMD:** `.venv\Scripts\activate.bat`
   - **Linux/macOS:** `source .venv/bin/activate`
   ```bash
   pip install -r requirements.txt
   ```

2. **Environment**
   Copy `.env.example` to `.env` in this folder (or copy your existing `.env` from the project root). Set:
   - `DATABASE_URL`: `postgresql+asyncpg://user:password@localhost:5432/interview_platform`
   - `JWT_SECRET_KEY`: strong secret for production
   - `OPENAI_API_KEY`: for AI (evaluation, question gen, skill gap)

3. **Database**
   From the `backend/` directory:
   ```bash
   alembic upgrade head
   ```

4. **Run**
   From the `backend/` directory:
   ```bash
   uvicorn web.main:app --reload
   ```
   - API: **http://localhost:8000/api/v1**
   - Docs: **http://localhost:8000/docs** (when `DEBUG=true`)

## Structure

- `web/` – FastAPI app (routes, services, repositories, models, schemas, ai_engine)
- `alembic/` – Migrations
- `.env` – Local config (create from `.env.example`)
