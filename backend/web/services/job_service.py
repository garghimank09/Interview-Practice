"""Job description service: CRUD. Used for question generation and skill gap."""

from uuid import UUID

from web.core.exceptions import NotFoundError
from web.repositories.job_repository import JobRepository
from web.schemas.job import JobCreate, JobResponse


class JobService:
    """Orchestrates job description CRUD."""

    def __init__(self, job_repo: JobRepository) -> None:
        self._job_repo = job_repo

    async def create(self, user_id: UUID, payload: JobCreate) -> JobResponse:
        """Create a job description."""
        job = await self._job_repo.create(
            user_id=user_id,
            title=payload.title,
            company=payload.company,
            description=payload.description,
            requirements=payload.requirements,
        )
        return JobResponse.model_validate(job)

    async def get_by_id(self, job_id: UUID, user_id: UUID) -> JobResponse:
        """Get one job; 404 if not found or not owner."""
        job = await self._job_repo.get_by_id(job_id, user_id=user_id)
        if not job:
            raise NotFoundError("Job not found")
        return JobResponse.model_validate(job)

    async def list_for_user(self, user_id: UUID) -> list[JobResponse]:
        """List all jobs for the user."""
        jobs = await self._job_repo.list_by_user(user_id)
        return [JobResponse.model_validate(j) for j in jobs]
