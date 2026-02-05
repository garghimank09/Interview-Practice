"""Evaluation request/response; AI output includes explainability (reasoning)."""

from uuid import UUID

from pydantic import BaseModel, Field


class EvaluationRequest(BaseModel):
    """Request to evaluate an answer for a given question."""

    question_id: UUID
    answer_text: str = Field(..., min_length=1)


class EvaluationResponse(BaseModel):
    """Evaluation result with score and explainability (why the score was given)."""

    id: UUID
    question_id: UUID
    score: float = Field(..., ge=0, le=100)
    feedback: str
    reasoning: str = Field(..., description="Why this score was given (explainability)")
    suggestions: list[str] = Field(default_factory=list)
