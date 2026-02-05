"""Session routes: create and list. All DB via SessionService -> repository."""

from uuid import UUID

from fastapi import APIRouter, Depends, status

from web.core.deps import DbSession, get_current_user_id
from web.repositories.evaluation_repository import EvaluationRepository
from web.repositories.session_repository import SessionRepository
from web.schemas.session import SessionCreate, SessionResponse
from web.services.session_service import SessionService

router = APIRouter()


def _session_service(session: DbSession) -> SessionService:
    return SessionService(
        SessionRepository(session),
        EvaluationRepository(session),
    )


@router.post("", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
async def create_session(
    payload: SessionCreate,
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> SessionResponse:
    """Create a new interview session with questions (authenticated)."""
    return await _session_service(session).create(user_id, payload)


@router.get("", response_model=list[SessionResponse])
async def list_sessions(
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> list[SessionResponse]:
    """List current user's interview sessions."""
    return await _session_service(session).list_for_user(user_id)


@router.get("/{session_id}", response_model=SessionResponse)
async def get_session(
    session_id: UUID,
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> SessionResponse:
    """Get one session by id (owner only)."""
    return await _session_service(session).get_by_id(session_id, user_id)
