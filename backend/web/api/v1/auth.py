"""Auth routes: register, login, me (profile + activity). No business logic; delegate to services."""

import logging
from uuid import UUID

from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse

from web.config import get_settings
from web.core.deps import DbSession, get_current_user_id
from web.core.exceptions import AppError, NotFoundError
from web.repositories.evaluation_repository import EvaluationRepository
from web.repositories.job_repository import JobRepository
from web.repositories.resume_repository import ResumeRepository
from web.repositories.session_repository import SessionRepository
from web.repositories.user_repository import UserRepository
from web.schemas.auth import MeResponse, Token, UserCreate, UserLogin
from web.services.auth_service import AuthService
from web.services.session_service import SessionService

router = APIRouter()
logger = logging.getLogger(__name__)


def _auth_service(session: DbSession) -> AuthService:
    return AuthService(UserRepository(session))


def _session_service(session: DbSession) -> SessionService:
    return SessionService(SessionRepository(session), EvaluationRepository(session))


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(payload: UserCreate, session: DbSession):
    """Register a new user and return JWT."""
    try:
        token = await _auth_service(session).register(payload)
        return token
    except AppError:
        raise
    except Exception as exc:
        logger.exception("Register failed: %s", exc)
        detail = str(exc) if get_settings().debug else "Registration failed"
        return JSONResponse(status_code=500, content={"detail": detail, "code": "INTERNAL_ERROR"})


@router.post("/login", response_model=Token)
async def login(payload: UserLogin, session: DbSession) -> Token:
    """Login with email/password and return JWT."""
    return await _auth_service(session).login(payload)


def _insights_from_category_scores(category_scores: list[tuple[str, float]]) -> tuple[list[str], list[str]]:
    """Derive strengths (avg >= 70) and areas_to_improve (avg < 70) from category scores."""
    if not category_scores:
        return [], []
    strengths = [cat for cat, avg in category_scores if avg >= 70]
    areas = [cat for cat, avg in category_scores if avg < 70]
    return (strengths, areas)


@router.get("/me", response_model=MeResponse)
async def get_me(
    session: DbSession,
    user_id: UUID = Depends(get_current_user_id),
) -> MeResponse:
    """Current user profile and activity stats for dashboard."""
    user = await UserRepository(session).get_by_id(user_id)
    if not user:
        raise NotFoundError("User not found")
    session_svc = _session_service(session)
    sessions = await session_svc.list_for_user(user_id)
    resumes = await ResumeRepository(session).list_by_user(user_id)
    jobs = await JobRepository(session).list_by_user(user_id)
    eval_repo = EvaluationRepository(session)
    category_scores = await eval_repo.get_category_scores_for_user(user_id)
    strengths, areas_to_improve = _insights_from_category_scores(category_scores)
    return MeResponse(
        id=user.id,
        email=user.email,
        sessions_count=len(sessions),
        resumes_count=len(resumes),
        jobs_count=len(jobs),
        recent_sessions=sessions[:5],
        strengths=strengths,
        areas_to_improve=areas_to_improve,
    )
