"""Interview session and session question repository."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from web.models.session import InterviewSession, SessionQuestion


class SessionRepository:
    """All session and question DB access."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_by_id(self, session_id: UUID, user_id: UUID | None = None) -> InterviewSession | None:
        """Fetch session by id; optionally restrict to owner."""
        q = (
            select(InterviewSession)
            .where(InterviewSession.id == session_id)
            .options(selectinload(InterviewSession.questions))
        )
        if user_id is not None:
            q = q.where(InterviewSession.user_id == user_id)
        result = await self._session.execute(q)
        return result.scalar_one_or_none()

    async def list_by_user(self, user_id: UUID) -> list[InterviewSession]:
        """List sessions for a user."""
        result = await self._session.execute(
            select(InterviewSession)
            .where(InterviewSession.user_id == user_id)
            .options(selectinload(InterviewSession.questions))
            .order_by(InterviewSession.id.desc())
        )
        return list(result.scalars().all())

    async def create(
        self,
        user_id: UUID,
        title: str,
        role: str | None,
        questions: list[dict],
        job_id: UUID | None = None,
    ) -> InterviewSession:
        """Create session and its questions in one go."""
        session = InterviewSession(
            user_id=user_id,
            title=title,
            role=role,
            job_id=job_id,
        )
        self._session.add(session)
        await self._session.flush()
        for i, q in enumerate(questions):
            sq = SessionQuestion(
                session_id=session.id,
                order_index=q.get("order_index", i),
                question_text=q["question_text"],
                category=q.get("category"),
            )
            self._session.add(sq)
        await self._session.flush()
        await self._session.refresh(session)
        await self._session.refresh(session, ["questions"])
        return session

    async def get_question(self, question_id: UUID, session_id: UUID) -> SessionQuestion | None:
        """Get a question by id within a session."""
        result = await self._session.execute(
            select(SessionQuestion).where(
                SessionQuestion.id == question_id,
                SessionQuestion.session_id == session_id,
            )
        )
        return result.scalar_one_or_none()
