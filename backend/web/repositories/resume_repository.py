"""Resume repository: CRUD and list by user."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from web.models.resume import Resume


class ResumeRepository:
    """All resume DB access."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_by_id(self, resume_id: UUID, user_id: UUID | None = None) -> Resume | None:
        """Fetch resume by id; optionally restrict to owner."""
        q = select(Resume).where(Resume.id == resume_id)
        if user_id is not None:
            q = q.where(Resume.user_id == user_id)
        result = await self._session.execute(q)
        return result.scalar_one_or_none()

    async def list_by_user(self, user_id: UUID) -> list[Resume]:
        """List resumes for a user, newest first by created_at."""
        result = await self._session.execute(
            select(Resume).where(Resume.user_id == user_id).order_by(Resume.created_at.desc())
        )
        return list(result.scalars().all())

    async def create(
        self,
        user_id: UUID,
        filename: str,
        file_path: str,
        parsed_text: str | None = None,
        parsed_data: dict | None = None,
    ) -> Resume:
        """Create resume record after upload and parse."""
        resume = Resume(
            user_id=user_id,
            filename=filename,
            file_path=file_path,
            parsed_text=parsed_text,
            parsed_data=parsed_data,
        )
        self._session.add(resume)
        await self._session.flush()
        await self._session.refresh(resume)
        return resume

    async def update_parsed(self, resume_id: UUID, parsed_text: str | None, parsed_data: dict | None) -> Resume | None:
        """Update parsed content after async parse."""
        resume = await self.get_by_id(resume_id)
        if not resume:
            return None
        resume.parsed_text = parsed_text
        resume.parsed_data = parsed_data
        await self._session.flush()
        await self._session.refresh(resume)
        return resume
