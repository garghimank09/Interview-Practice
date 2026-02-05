"""Resume upload and parsed response schemas."""

from uuid import UUID

from pydantic import BaseModel, Field

from web.schemas.job import JobResponse


class ResumeResponse(BaseModel):
    """Resume record with parsed data (skills in parsed_data)."""

    id: UUID
    filename: str
    parsed_text: str | None
    parsed_data: dict | None

    model_config = {"from_attributes": True}


class SkillGapRequest(BaseModel):
    """Request skill gap analysis for a job and resume."""

    job_id: UUID
    resume_id: UUID


class SkillGapResponse(BaseModel):
    """Skill gap analysis: strengths, gaps, suggestions (explainable)."""

    strengths: list[str] = Field(default_factory=list)
    gaps: list[str] = Field(default_factory=list)
    suggestions: list[str] = Field(default_factory=list)
    summary: str = ""


class RelatedJobOut(BaseModel):
    """A job with match percentage for resume-based recommendation."""

    job: JobResponse
    match_percentage: float = Field(..., ge=0, le=100)


class SuggestedRolesResponse(BaseModel):
    """AI-suggested job roles from resume skills and projects."""

    roles: list[str] = Field(default_factory=list)
