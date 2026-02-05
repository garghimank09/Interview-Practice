"""Interview session service: create and list sessions. Delegates DB to repository."""

from uuid import UUID

from web.core.exceptions import NotFoundError
from web.repositories.evaluation_repository import EvaluationRepository
from web.repositories.session_repository import SessionRepository
from web.schemas.session import SessionCreate, SessionResponse


class SessionService:
    """Orchestrates session creation and listing; enforces ownership."""

    def __init__(
        self,
        session_repo: SessionRepository,
        evaluation_repo: EvaluationRepository | None = None,
    ) -> None:
        self._session_repo = session_repo
        self._evaluation_repo = evaluation_repo

    async def create(self, user_id: UUID, payload: SessionCreate) -> SessionResponse:
        """Create a new interview session; questions optional (can be added via generate)."""
        questions_data = [
            {
                "question_text": q.question_text,
                "category": q.category,
                "order_index": q.order_index,
            }
            for q in payload.questions
        ]
        session = await self._session_repo.create(
            user_id=user_id,
            title=payload.title,
            role=payload.role,
            questions=questions_data,
            job_id=payload.job_id,
        )
        return SessionResponse.model_validate(session)

    async def get_by_id(self, session_id: UUID, user_id: UUID) -> SessionResponse:
        """Get one session by id; 404 if not found, 403 if not owner."""
        session = await self._session_repo.get_by_id(session_id, user_id=user_id)
        if not session:
            raise NotFoundError("Session not found")
        return SessionResponse.model_validate(session)

    async def list_for_user(self, user_id: UUID) -> list[SessionResponse]:
        """List all sessions for the user with optional evaluation stats."""
        sessions = await self._session_repo.list_by_user(user_id)
        session_ids = [s.id for s in sessions]
        stats = {}
        if self._evaluation_repo and session_ids:
            stats = await self._evaluation_repo.get_aggregates_by_session_ids(session_ids)
        out = []
        for s in sessions:
            data = SessionResponse.model_validate(s)
            if s.id in stats:
                data.average_score = stats[s.id]["average_score"]
                data.evaluations_count = stats[s.id]["evaluations_count"]
            out.append(data)
        return out
