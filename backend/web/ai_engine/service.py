"""
AI engine service: calls LLM with parameterized prompts and returns structured output.
All responses include explainability (reasoning). No prompts defined here; use prompts module.
"""

import json
import re
from typing import Any

from web.ai_engine.prompts import (
    build_evaluate_prompt,
    build_extract_resume_prompt,
    build_generate_questions_prompt,
    build_skill_gap_prompt,
    build_suggest_roles_prompt,
)
from web.config import get_settings

# Optional: use OpenAI; can be swapped for another provider via interface
try:
    from openai import AsyncOpenAI
except ImportError:
    AsyncOpenAI = None  # type: ignore[misc, assignment]


class AIEngine:
    """
    Handles LLM calls for interview evaluation. Uses parameterized prompts and
    returns structured data with score + feedback + reasoning (explainability).
    """

    def __init__(self) -> None:
        settings = get_settings()
        self._model = settings.ai_model
        self._client = AsyncOpenAI(api_key=settings.openai_api_key) if AsyncOpenAI and settings.openai_api_key else None

    async def evaluate_answer(
        self,
        question: str,
        answer: str,
        role: str | None = None,
    ) -> dict[str, Any]:
        """
        Evaluate an interview answer. Returns dict with score, feedback, reasoning, suggestions.
        Reasoning explains why the score was given (explainability requirement).
        """
        prompt = build_evaluate_prompt(question=question, answer=answer, role=role)
        if not self._client:
            from web.core.exceptions import AppError
            raise AppError(
                detail="AI evaluation unavailable: OPENAI_API_KEY not configured.",
                status_code=503,
                code="AI_NOT_CONFIGURED",
            )
        response = await self._client.chat.completions.create(
            model=self._model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
        )
        content = (response.choices[0].message.content or "").strip()
        # Parse JSON from response (allow markdown code block wrapper)
        if content.startswith("```"):
            lines = content.split("\n")
            content = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
        data = json.loads(content)
        return {
            "score": float(data.get("score", 0)),
            "feedback": str(data.get("feedback", "")),
            "reasoning": str(data.get("reasoning", "")),
            "suggestions": list(data.get("suggestions", [])),
        }

    def _ensure_client(self) -> None:
        """Raise if LLM client not configured."""
        if not self._client:
            from web.core.exceptions import AppError
            raise AppError(
                detail="AI service unavailable: OPENAI_API_KEY not configured.",
                status_code=503,
                code="AI_NOT_CONFIGURED",
            )

    async def _call_llm_json(self, prompt: str) -> dict[str, Any]:
        """Call LLM and parse JSON from response."""
        self._ensure_client()
        response = await self._client.chat.completions.create(
            model=self._model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
        )
        content = (response.choices[0].message.content or "").strip()
        if content.startswith("```"):
            lines = content.split("\n")
            content = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
        return json.loads(content)

    async def generate_questions(
        self,
        job_title: str,
        job_description: str | None,
        job_requirements: str | None,
        company: str | None = None,
        resume_text: str | None = None,
        count: int = 5,
    ) -> list[dict[str, Any]]:
        """Generate interview questions for a job (and optional resume). Returns list of {question_text, category}."""
        prompt = build_generate_questions_prompt(
            title=job_title,
            description=job_description,
            requirements=job_requirements,
            company=company,
            resume_text=resume_text,
            count=count,
        )
        data = await self._call_llm_json(prompt)
        questions = data.get("questions", [])
        return [
            {"question_text": q.get("question_text", ""), "category": q.get("category")}
            for q in questions
            if q.get("question_text")
        ]

    async def skill_gap_analysis(
        self,
        job_title: str,
        job_description: str,
        resume_text: str,
    ) -> dict[str, Any]:
        """Analyze skill gap between resume and job. Returns strengths, gaps, suggestions, summary."""
        prompt = build_skill_gap_prompt(
            job_title=job_title,
            job_description=job_description,
            resume_text=resume_text,
        )
        data = await self._call_llm_json(prompt)
        return {
            "strengths": list(data.get("strengths", [])),
            "gaps": list(data.get("gaps", [])),
            "suggestions": list(data.get("suggestions", [])),
            "summary": str(data.get("summary", "")),
        }

    async def suggest_roles_from_resume(
        self,
        skills: list[str],
        projects: list[str],
        experience: list[str] | None = None,
    ) -> list[str]:
        """
        Suggest top 5 job roles that fit the resume based on skills and projects.
        Returns list of role title strings (max 5).
        """
        if not skills and not projects:
            return []
        self._ensure_client()
        prompt = build_suggest_roles_prompt(
            skills=skills,
            projects=projects,
            experience=experience,
        )
        data = await self._call_llm_json(prompt)
        roles = data.get("roles") or []
        if not isinstance(roles, list):
            return []
        return [str(r).strip() for r in roles if r and str(r).strip()]

    async def extract_resume_details(self, resume_text: str) -> dict[str, Any]:
        """
        Extract name, role, skills, experience, projects from resume text.
        Returns dict with keys: name, role, skills (list), experience (list), projects (list).
        Uses LLM when configured; otherwise falls back to heuristic parsing.
        """
        if not resume_text or not resume_text.strip():
            return _extract_resume_details_fallback("")
        try:
            if self._client:
                prompt = build_extract_resume_prompt(resume_text)
                data = await self._call_llm_json(prompt)
                return {
                    "name": str(data.get("name", "")).strip(),
                    "email": str(data.get("email", "")).strip(),
                    "role": str(data.get("role", "")).strip(),
                    "skills": list(data.get("skills", [])) if isinstance(data.get("skills"), list) else [],
                    "experience": list(data.get("experience", [])) if isinstance(data.get("experience"), list) else [],
                    "projects": list(data.get("projects", [])) if isinstance(data.get("projects"), list) else [],
                }
        except Exception:
            pass
        return _extract_resume_details_fallback(resume_text)


def _extract_resume_details_fallback(resume_text: str) -> dict[str, Any]:
    """
    Heuristic extraction when LLM is unavailable. Finds sections by common headers
    and parses name (first substantial line), role, skills, experience, projects.
    """
    result: dict[str, Any] = {
        "name": "",
        "email": "",
        "role": "",
        "skills": [],
        "experience": [],
        "projects": [],
    }
    # Extract email with regex if present
    email_match = re.search(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+", resume_text)
    if email_match:
        result["email"] = email_match.group(0)
    if not resume_text or not resume_text.strip():
        return result
    lines = [ln.strip() for ln in resume_text.splitlines() if ln.strip()]
    if not lines:
        return result
    # First line often is the name (title case, no digits)
    first = lines[0]
    if len(first) < 50 and not re.search(r"\d{4}", first):
        result["name"] = first
    # Section headers (case-insensitive)
    section_headers = re.compile(
        r"^(experience|work\s+experience|employment|skills|technical\s+skills|projects|education|summary|objective)",
        re.I,
    )
    current_section: str | None = None
    current_items: list[str] = []
    experience_list: list[str] = []
    skills_list: list[str] = []
    projects_list: list[str] = []

    def flush_section() -> None:
        nonlocal current_section, current_items
        if not current_section or not current_items:
            return
        text = " ".join(current_items).strip()
        if not text:
            return
        if current_section in ("experience", "work experience", "employment"):
            experience_list.append(text[:500])
        elif current_section in ("skills", "technical skills"):
            for part in re.split(r"[,;|]|\band\b", text):
                skill = part.strip()
                if skill and len(skill) < 100:
                    skills_list.append(skill)
        elif current_section == "projects":
            projects_list.append(text[:400])
        current_items = []

    for line in lines[1:]:
        match = section_headers.match(line)
        if match:
            flush_section()
            current_section = match.group(1).lower()
            current_items = []
        else:
            if current_section:
                current_items.append(line)
            elif not result["role"] and len(line) < 80 and not re.search(r"\d{4}", line):
                result["role"] = line
    flush_section()
    result["experience"] = experience_list[:15]
    result["skills"] = skills_list[:50] if skills_list else list(dict.fromkeys(re.findall(r"\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b", resume_text)))[:30]
    result["projects"] = projects_list[:10]
    return result
