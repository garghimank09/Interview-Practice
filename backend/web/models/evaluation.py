"""Evaluation of a user answer: score + JSONB for AI output (feedback, reasoning)."""

import uuid
from typing import TYPE_CHECKING, Any

from sqlalchemy import ForeignKey, Float
from sqlalchemy.dialects.postgresql import JSONB, UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from web.core.base import Base

if TYPE_CHECKING:
    from web.models.session import InterviewSession


class Evaluation(Base):
    """AI evaluation of an answer. JSONB stores flexible LLM output (feedback, reasoning)."""

    __tablename__ = "evaluations"

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    session_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("interview_sessions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    question_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("session_questions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    answer_text: Mapped[str] = mapped_column(nullable=False)
    score: Mapped[float] = mapped_column(Float, nullable=False)
    # Flexible AI output: feedback, reasoning, suggestions (explainability)
    ai_output: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)

    session: Mapped["InterviewSession"] = relationship(
        "InterviewSession",
        back_populates="evaluations",
    )
