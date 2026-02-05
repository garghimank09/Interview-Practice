"""Evaluation repository: persist AI evaluation results."""

from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from web.models.evaluation import Evaluation
from web.models.session import InterviewSession, SessionQuestion


class EvaluationRepository:
    """All evaluation DB access. JSONB ai_output stored as-is from AI engine."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def create(
        self,
        session_id: UUID,
        question_id: UUID,
        answer_text: str,
        score: float,
        ai_output: dict,
    ) -> Evaluation:
        """Persist one evaluation (score + flexible AI output)."""
        evaluation = Evaluation(
            session_id=session_id,
            question_id=question_id,
            answer_text=answer_text,
            score=score,
            ai_output=ai_output,
        )
        self._session.add(evaluation)
        await self._session.flush()
        await self._session.refresh(evaluation)
        return evaluation

    async def get_aggregates_by_session_ids(
        self, session_ids: list[UUID]
    ) -> dict[UUID, dict]:
        """Return average_score and evaluations_count per session_id."""
        if not session_ids:
            return {}
        stmt = (
            select(
                Evaluation.session_id,
                func.avg(Evaluation.score).label("avg_score"),
                func.count(Evaluation.id).label("cnt"),
            )
            .where(Evaluation.session_id.in_(session_ids))
            .group_by(Evaluation.session_id)
        )
        result = await self._session.execute(stmt)
        return {row[0]: {"average_score": float(row[1] or 0), "evaluations_count": int(row[2] or 0)} for row in result}

    async def get_category_scores_for_user(self, user_id: UUID) -> list[tuple[str, float]]:
        """Average score per question category for the user's evaluations. (category, avg_score)."""
        stmt = (
            select(
                SessionQuestion.category,
                func.avg(Evaluation.score).label("avg_score"),
            )
            .select_from(Evaluation)
            .join(SessionQuestion, Evaluation.question_id == SessionQuestion.id)
            .join(InterviewSession, Evaluation.session_id == InterviewSession.id)
            .where(InterviewSession.user_id == user_id)
            .group_by(SessionQuestion.category)
        )
        result = await self._session.execute(stmt)
        return [
            (row[0] if row[0] else "General", round(float(row[1] or 0), 1))
            for row in result
        ]
