"""Evaluation routes: submit answer and get AI evaluation. Thin delegation to service."""

from uuid import UUID

from fastapi import APIRouter, Depends, status

from web.ai_engine.service import AIEngine
from web.core.deps import DbSession, get_current_user_id
from web.repositories.evaluation_repository import EvaluationRepository
from web.repositories.session_repository import SessionRepository
from web.schemas.evaluation import EvaluationRequest, EvaluationResponse
from web.services.evaluation_service import EvaluationService

router = APIRouter()


def _evaluation_service(session: DbSession) -> EvaluationService:
    return EvaluationService(
        SessionRepository(session),
        EvaluationRepository(session),
        AIEngine(),
    )


@router.post(
    "/{session_id}/evaluate",
    response_model=EvaluationResponse,
    status_code=status.HTTP_201_CREATED,
)
async def evaluate_answer(
    session_id: UUID,
    payload: EvaluationRequest,
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> EvaluationResponse:
    """
    Submit an answer for a question and receive AI evaluation.
    Response includes score, feedback, reasoning (explainability), and suggestions.
    """
    return await _evaluation_service(session).evaluate(session_id, user_id, payload)
