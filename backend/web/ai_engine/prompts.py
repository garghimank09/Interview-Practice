"""
Reusable, parameterized LLM prompts. Never hardcode prompts in routes or services.
All prompts live here for consistency and A/B testing.
"""

# Template for evaluating an interview answer. Placeholders: question, answer, role (optional).
# Output must include score (0-100), feedback, reasoning (explainability), and suggestions.
PROMPT_EVALUATE_ANSWER = """You are an expert interview coach. Evaluate the following interview answer.

Question: {question}
Answer: {answer}
{focus_context}

Provide:
1. A score from 0 to 100 (numeric only for the score field).
2. Brief feedback on strengths and gaps.
3. Clear reasoning explaining why you gave this score (explainability).
4. Up to 3 concrete suggestions to improve.

Respond in JSON with exactly these keys: score (number), feedback (string), reasoning (string), suggestions (array of strings).
Do not include any text outside the JSON."""

FOCUS_CONTEXT_ROLE = "Role/position being interviewed for: {role}."


def build_evaluate_prompt(question: str, answer: str, role: str | None = None) -> str:
    """Build the evaluation prompt with given parameters."""
    focus = (FOCUS_CONTEXT_ROLE.format(role=role) if role else "").strip()
    focus_context = f"Context: {focus}" if focus else ""
    return PROMPT_EVALUATE_ANSWER.format(
        question=question,
        answer=answer,
        focus_context=focus_context,
    ).strip()


# ---- Question generation ----
PROMPT_GENERATE_QUESTIONS = """You are an expert interview coach. Generate {count} interview questions for the following role/job.

Job title: {title}
Company: {company}
Job description:
{description}
Requirements:
{requirements}
{resume_context}

Provide a mix of behavioral and technical questions appropriate for this role. For each question include: question_text (string), category (string, e.g. "behavioral", "technical", "situational").

Respond in JSON with a single key "questions" (array of objects with keys: question_text, category). No other text."""

RESUME_CONTEXT = """
Candidate resume (for tailoring questions):
{resume_text}
"""


def build_generate_questions_prompt(
    title: str,
    description: str | None,
    requirements: str | None,
    company: str | None = None,
    resume_text: str | None = None,
    count: int = 5,
) -> str:
    """Build prompt for AI question generation."""
    desc = description or "Not provided"
    reqs = requirements or "Not provided"
    company_line = f"Company: {company}" if company else ""
    resume_context = ""
    if resume_text:
        resume_context = RESUME_CONTEXT.format(resume_text=resume_text[:3000])
    return PROMPT_GENERATE_QUESTIONS.format(
        count=count,
        title=title,
        company=company_line,
        description=desc,
        requirements=reqs,
        resume_context=resume_context,
    ).strip()


# ---- Skill gap analysis ----
PROMPT_SKILL_GAP = """You are an expert career coach. Analyze the gap between the candidate's profile and the job requirements.

Job title: {title}
Job requirements/description:
{job_context}

Candidate resume (or profile):
{resume_context}

Provide:
1. strengths: list of 3-5 strengths the candidate has for this role
2. gaps: list of 3-5 skill or experience gaps
3. suggestions: list of 3-5 concrete improvement suggestions (courses, projects, practice)
4. summary: 2-3 sentence overall assessment

Respond in JSON with exactly those keys. No other text."""


def build_skill_gap_prompt(
    job_title: str,
    job_description: str,
    resume_text: str,
) -> str:
    """Build prompt for skill gap analysis."""
    return PROMPT_SKILL_GAP.format(
        title=job_title,
        job_context=job_description[:4000],
        resume_context=resume_text[:4000],
    ).strip()


# ---- Resume structured extraction (Name, Role, Skills, Experience, Projects) ----
PROMPT_EXTRACT_RESUME = """Extract structured details from the following resume text.

Resume text:
{resume_text}

Extract and return a JSON object with exactly these keys:
- name: full name of the person (string, or empty string if not found)
- email: email address (string, or empty string if not found)
- role: current or desired job title/role (string, or empty string if not found)
- skills: array of skill names (e.g. ["Python", "SQL", "Leadership"]); empty array if none found
- experience: array of strings, each one a brief job/position entry (e.g. "Software Engineer at X (2020-2023)")
- projects: array of strings, each one a brief project name or description; empty array if none found

Use only information explicitly present in the resume. Do not invent data. Respond with JSON only, no other text."""


def build_extract_resume_prompt(resume_text: str) -> str:
    """Build prompt for extracting name, role, skills, experience, projects from resume text."""
    return PROMPT_EXTRACT_RESUME.format(resume_text=resume_text[:6000].strip())


# ---- Suggest roles from resume (skills & projects) ----
PROMPT_SUGGEST_ROLES = """Based only on the following resume information, suggest exactly 5 job roles or titles that best fit this profile (top 5 only).
Focus on the most relevant roles that match the skills and projects listed. Order by relevance.

Skills: {skills}
Projects: {projects}
{experience_block}

Return a JSON object with a single key "roles" (array of exactly 5 strings). Each string is one job role/title. No duplicates. No other text."""


def build_suggest_roles_prompt(
    skills: list[str],
    projects: list[str],
    experience: list[str] | None = None,
) -> str:
    """Build prompt for suggesting job roles from resume skills and projects."""
    skills_text = ", ".join(skills) if skills else "None listed"
    projects_text = "; ".join(projects) if projects else "None listed"
    experience_block = ""
    if experience and len(experience) > 0:
        experience_block = "Experience (brief): " + "; ".join(experience[:5])
    return PROMPT_SUGGEST_ROLES.format(
        skills=skills_text,
        projects=projects_text,
        experience_block=experience_block,
    ).strip()
