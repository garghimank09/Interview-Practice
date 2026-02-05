"""Job description request/response schemas."""

from uuid import UUID

from pydantic import BaseModel, Field


class JobCreate(BaseModel):
    """Create or save a job description."""

    title: str = Field(..., min_length=1, max_length=255)
    company: str | None = Field(None, max_length=255)
    description: str | None = None
    requirements: str | None = None


class JobResponse(BaseModel):
    """Job description in API response."""

    id: UUID
    title: str
    company: str | None
    description: str | None
    requirements: str | None

    model_config = {"from_attributes": True}
