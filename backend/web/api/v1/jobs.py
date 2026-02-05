"""Job description routes and AI: generate questions, skill gap."""

from uuid import UUID

from fastapi import APIRouter, Depends, status

from web.ai_engine.service import AIEngine
from web.core.deps import DbSession, get_current_user_id
from web.repositories.job_repository import JobRepository
from web.repositories.resume_repository import ResumeRepository
from web.schemas.job import JobCreate, JobResponse
from web.schemas.resume import SkillGapRequest, SkillGapResponse
from web.schemas.session import GenerateQuestionsRequest, GenerateQuestionsResponse, GeneratedQuestionOut
from web.services.job_service import JobService

router = APIRouter()


def _job_service(session: DbSession) -> JobService:
    return JobService(JobRepository(session))


@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
async def create_job(
    payload: JobCreate,
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> JobResponse:
    """Create a job description for interview prep."""
    return await _job_service(session).create(user_id, payload)


@router.get("", response_model=list[JobResponse])
async def list_jobs(
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> list[JobResponse]:
    """List current user's job descriptions."""
    return await _job_service(session).list_for_user(user_id)


@router.get("/{job_id}", response_model=JobResponse)
async def get_job(
    job_id: UUID,
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> JobResponse:
    """Get one job by id."""
    return await _job_service(session).get_by_id(job_id, user_id)


@router.post("/{job_id}/generate-questions", response_model=GenerateQuestionsResponse)
async def generate_questions(
    job_id: UUID,
    payload: GenerateQuestionsRequest,
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> GenerateQuestionsResponse:
    """Generate interview questions for this job (and optional resume)."""
    job_repo = JobRepository(session)
    resume_repo = ResumeRepository(session)
    job = await job_repo.get_by_id(job_id, user_id=user_id)
    if not job:
        from web.core.exceptions import NotFoundError
        raise NotFoundError("Job not found")
    resume_text: str | None = None
    if payload.resume_id:
        resume = await resume_repo.get_by_id(payload.resume_id, user_id=user_id)
        if resume and resume.parsed_text:
            resume_text = resume.parsed_text
    ai = AIEngine()
    questions = await ai.generate_questions(
        job_title=job.title,
        job_description=job.description,
        job_requirements=job.requirements,
        company=job.company,
        resume_text=resume_text,
        count=payload.count,
    )
    return GenerateQuestionsResponse(
        questions=[GeneratedQuestionOut(question_text=q["question_text"], category=q.get("category")) for q in questions],
    )


@router.post("/skill-gap", response_model=SkillGapResponse)
async def skill_gap_analysis(
    payload: SkillGapRequest,
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> SkillGapResponse:
    """Analyze skill gap between a resume and a job."""
    from web.core.exceptions import NotFoundError, ValidationError
    job_repo = JobRepository(session)
    resume_repo = ResumeRepository(session)
    job = await job_repo.get_by_id(payload.job_id, user_id=user_id)
    resume = await resume_repo.get_by_id(payload.resume_id, user_id=user_id)
    if not job:
        raise NotFoundError("Job not found")
    if not resume:
        raise NotFoundError("Resume not found")
    job_desc = (job.description or "") + "\n" + (job.requirements or "")
    resume_text = resume.parsed_text or ""
    if not resume_text:
        raise ValidationError("Resume has no parsed text; re-upload or try another resume.")
    ai = AIEngine()
    result = await ai.skill_gap_analysis(
        job_title=job.title,
        job_description=job_desc,
        resume_text=resume_text,
    )
    return SkillGapResponse(
        strengths=result["strengths"],
        gaps=result["gaps"],
        suggestions=result["suggestions"],
        summary=result["summary"],
    )
