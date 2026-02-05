"""
Evaluation service: orchestrate AI evaluation and persistence.
Uses AIEngine (parameterized prompts) and repositories; no prompts in service.
"""

from uuid import UUID

from web.ai_engine.service import AIEngine
from web.core.exceptions import NotFoundError
from web.repositories.evaluation_repository import EvaluationRepository
from web.repositories.session_repository import SessionRepository
from web.schemas.evaluation import EvaluationRequest, EvaluationResponse


class EvaluationService:
    """Orchestrates answer evaluation: load question, call AI engine, persist result."""

    def __init__(
        self,
        session_repo: SessionRepository,
        evaluation_repo: EvaluationRepository,
        ai_engine: AIEngine,
    ) -> None:
        self._session_repo = session_repo
        self._evaluation_repo = evaluation_repo
        self._ai_engine = ai_engine

    async def evaluate(
        self,
        session_id: UUID,
        user_id: UUID,
        payload: EvaluationRequest,
    ) -> EvaluationResponse:
        """
        Evaluate user answer for a question in the session. AI response includes
        reasoning (explainability). Result is persisted and returned.
        """
        session = await self._session_repo.get_by_id(session_id, user_id=user_id)
        if not session:
            raise NotFoundError("Session not found")
        question = await self._session_repo.get_question(payload.question_id, session_id)
        if not question:
            raise NotFoundError("Question not found in this session")
        # AI engine uses parameterized prompts; no hardcoded prompts here
        ai_result = await self._ai_engine.evaluate_answer(
            question=question.question_text,
            answer=payload.answer_text,
            role=session.role,
        )
        evaluation = await self._evaluation_repo.create(
            session_id=session_id,
            question_id=payload.question_id,
            answer_text=payload.answer_text,
            score=ai_result["score"],
            ai_output=ai_result,
        )
        return EvaluationResponse(
            id=evaluation.id,
            question_id=evaluation.question_id,
            score=evaluation.score,
            feedback=ai_result["feedback"],
            reasoning=ai_result["reasoning"],
            suggestions=ai_result.get("suggestions", []),
        )
