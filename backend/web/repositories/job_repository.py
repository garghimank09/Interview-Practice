"""Job description repository."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from web.models.job import JobDescription


class JobRepository:
    """All job description DB access."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_by_id(self, job_id: UUID, user_id: UUID | None = None) -> JobDescription | None:
        """Fetch job by id; optionally restrict to owner."""
        q = select(JobDescription).where(JobDescription.id == job_id)
        if user_id is not None:
            q = q.where(JobDescription.user_id == user_id)
        result = await self._session.execute(q)
        return result.scalar_one_or_none()

    async def list_by_user(self, user_id: UUID) -> list[JobDescription]:
        """List jobs for a user."""
        result = await self._session.execute(
            select(JobDescription).where(JobDescription.user_id == user_id).order_by(JobDescription.id.desc())
        )
        return list(result.scalars().all())

    async def create(
        self,
        user_id: UUID,
        title: str,
        company: str | None = None,
        description: str | None = None,
        requirements: str | None = None,
    ) -> JobDescription:
        """Create job description."""
        job = JobDescription(
            user_id=user_id,
            title=title,
            company=company,
            description=description,
            requirements=requirements,
        )
        self._session.add(job)
        await self._session.flush()
        await self._session.refresh(job)
        return job
