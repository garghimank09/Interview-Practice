"""Interview session and question schemas."""

from uuid import UUID

from pydantic import BaseModel, Field


class QuestionIn(BaseModel):
    """Single question input when creating a session."""

    question_text: str = Field(..., min_length=1)
    category: str | None = None
    order_index: int = 0


class SessionCreate(BaseModel):
    """Create interview session request."""

    title: str = Field(..., min_length=1, max_length=255)
    role: str | None = None
    job_id: UUID | None = None
    questions: list[QuestionIn] = Field(default_factory=list, min_length=0)


class GenerateQuestionsRequest(BaseModel):
    """Request AI-generated questions for a job (and optional resume)."""

    job_id: UUID
    resume_id: UUID | None = None
    count: int = Field(10, ge=10, le=50)


class QuestionOut(BaseModel):
    """Question in response."""

    id: UUID
    order_index: int
    question_text: str
    category: str | None

    model_config = {"from_attributes": True}


class SessionResponse(BaseModel):
    """Session with questions (no evaluations). Optional stats for dashboard."""

    id: UUID
    title: str
    role: str | None
    job_id: UUID | None
    questions: list[QuestionOut]
    average_score: float | None = None
    evaluations_count: int | None = None

    model_config = {"from_attributes": True}


class GeneratedQuestionOut(BaseModel):
    """Single AI-generated question."""

    question_text: str
    category: str | None


class GenerateQuestionsResponse(BaseModel):
    """AI-generated questions for a session."""

    questions: list[GeneratedQuestionOut]
