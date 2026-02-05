"""Auth-related request/response schemas."""

from uuid import UUID

from pydantic import BaseModel, EmailStr

from web.schemas.session import SessionResponse


class UserCreate(BaseModel):
    """Registration payload."""

    email: EmailStr
    password: str


class UserLogin(BaseModel):
    """Login payload."""

    email: EmailStr
    password: str


class Token(BaseModel):
    """JWT access token response."""

    access_token: str
    token_type: str = "bearer"


class UserProfile(BaseModel):
    """Current user profile (safe fields only)."""

    id: UUID
    email: str


class MeResponse(BaseModel):
    """Current user profile + activity stats for dashboard."""

    id: UUID
    email: str
    sessions_count: int
    resumes_count: int
    jobs_count: int
    recent_sessions: list[SessionResponse]
    strengths: list[str] = []
    areas_to_improve: list[str] = []
