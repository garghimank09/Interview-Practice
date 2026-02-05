"""Resume–job match scoring. No LLM; keyword/skill overlap for related-jobs recommendations."""

import re


def _normalize_words(text: str | None) -> set[str]:
    """Lowercase alphanumeric tokens from text."""
    if not text or not text.strip():
        return set()
    tokens = re.findall(r"[a-z0-9]+", text.lower())
    return set(tokens)


def compute_match_percentage(
    resume_parsed_data: dict | None,
    resume_parsed_text: str | None,
    job_title: str,
    job_description: str | None,
    job_requirements: str | None,
) -> float:
    """
    Compute 0–100 ATS-style match: resume skills, role, and projects vs job text.
    Uses skill, role, and project overlap with job title, description, and requirements.
    """
    resume_terms: set[str] = set()
    if resume_parsed_data and isinstance(resume_parsed_data, dict):
        skills = resume_parsed_data.get("skills") or []
        if isinstance(skills, list):
            for s in skills:
                if isinstance(s, str):
                    resume_terms.update(_normalize_words(s))
        role = resume_parsed_data.get("role")
        if isinstance(role, str) and role.strip():
            resume_terms.update(_normalize_words(role))
        projects = resume_parsed_data.get("projects") or []
        if isinstance(projects, list):
            for p in projects:
                if isinstance(p, str):
                    resume_terms.update(_normalize_words(p))
    if resume_parsed_text:
        # Add first 500 chars of resume text for extra keywords
        resume_terms.update(_normalize_words(resume_parsed_text[:500]))

    if not resume_terms:
        return 0.0

    job_text = " ".join(
        filter(None, [job_title, job_description or "", job_requirements or ""])
    )
    job_terms = _normalize_words(job_text)
    if not job_terms:
        return 0.0

    overlap = len(resume_terms & job_terms)
    # Fraction of resume terms that appear in the job
    score = (overlap / len(resume_terms)) * 100.0
    return min(100.0, round(score, 1))
