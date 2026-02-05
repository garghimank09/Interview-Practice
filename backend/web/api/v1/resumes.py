"""Resume routes: upload, list, get, related-jobs. All via ResumeService."""

from uuid import UUID

from fastapi import APIRouter, Depends, File, status, UploadFile

from web.core.deps import DbSession, get_current_user_id
from web.repositories.job_repository import JobRepository
from web.repositories.resume_repository import ResumeRepository
from web.schemas.job import JobResponse
from web.schemas.resume import RelatedJobOut, ResumeResponse, SuggestedRolesResponse
from web.services.job_match import compute_match_percentage
from web.services.resume_service import ResumeService

router = APIRouter()


def _resume_service(session: DbSession) -> ResumeService:
    return ResumeService(ResumeRepository(session))


@router.post("", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    session: DbSession,
    file: UploadFile = File(...),
    user_id: UUID = Depends(get_current_user_id),
) -> ResumeResponse:
    """Upload a resume (PDF or Word .docx); it is parsed and stored."""
    content = await file.read()
    return await _resume_service(session).upload(user_id, file.filename or "resume.pdf", content)


@router.get("", response_model=list[ResumeResponse])
async def list_resumes(
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> list[ResumeResponse]:
    """List current user's resumes."""
    return await _resume_service(session).list_for_user(user_id)


@router.get("/{resume_id}/related-jobs", response_model=list[RelatedJobOut])
async def get_related_jobs(
    resume_id: UUID,
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> list[RelatedJobOut]:
    """Return user's jobs with match percentage for this resume (skills/role vs job)."""
    resume_service = _resume_service(session)
    resume = await resume_service.get_by_id(resume_id, user_id)
    job_repo = JobRepository(session)
    jobs = await job_repo.list_by_user(user_id)
    if not jobs:
        return []

    results: list[RelatedJobOut] = []
    for job in jobs:
        pct = compute_match_percentage(
            resume_parsed_data=resume.parsed_data,
            resume_parsed_text=resume.parsed_text,
            job_title=job.title,
            job_description=job.description,
            job_requirements=job.requirements,
        )
        results.append(
            RelatedJobOut(
                job=JobResponse.model_validate(job),
                match_percentage=pct,
            )
        )
    results.sort(key=lambda x: x.match_percentage, reverse=True)
    return results


@router.get("/{resume_id}/suggested-roles", response_model=SuggestedRolesResponse)
async def get_suggested_roles(
    resume_id: UUID,
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> SuggestedRolesResponse:
    """Suggest multiple job roles from resume skills and projects (AI)."""
    from web.ai_engine.service import AIEngine

    resume_service = _resume_service(session)
    resume = await resume_service.get_by_id(resume_id, user_id)
    parsed = resume.parsed_data or {}
    skills = list(parsed.get("skills") or []) if isinstance(parsed.get("skills"), list) else []
    projects = list(parsed.get("projects") or []) if isinstance(parsed.get("projects"), list) else []
    experience = list(parsed.get("experience") or []) if isinstance(parsed.get("experience"), list) else []
    if not skills and not projects:
        return SuggestedRolesResponse(roles=[])
    ai = AIEngine()
    roles = await ai.suggest_roles_from_resume(skills=skills, projects=projects, experience=experience)
    return SuggestedRolesResponse(roles=roles[:5])


@router.get("/{resume_id}", response_model=ResumeResponse)
async def get_resume(
    resume_id: UUID,
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> ResumeResponse:
    """Get one resume by id."""
    return await _resume_service(session).get_by_id(resume_id, user_id)
