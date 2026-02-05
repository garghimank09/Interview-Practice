"""
Smart Interview Preparation Platform – FastAPI application entry point.
Centralized error handling and API versioning live here.
"""

import logging
from contextlib import asynccontextmanager
from typing import Any

import asyncpg
from fastapi import FastAPI, Request, status
from sqlalchemy.exc import IntegrityError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from web.api.v1.router import api_router
from web.config import get_settings
from web.core.database import async_engine, init_db
from web.core.exceptions import AppError
# Import models so Base.metadata is populated for create_all (or use Alembic in production)
from web.models import (  # noqa: F401
    Evaluation,
    InterviewSession,
    JobDescription,
    Resume,
    SessionQuestion,
    User,
)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize resources on startup and clean up on shutdown."""
    try:
        await init_db()
    except asyncpg.InvalidCatalogNameError:
        db_name = get_settings().database_url.split("/")[-1].split("?")[0]
        logger.error(
            "Database '%s' does not exist. Create it with: createdb -U postgres %s",
            db_name,
            db_name,
        )
        app.state.db_available = False
    except Exception as e:
        logger.exception("Database connection failed: %s", e)
        app.state.db_available = False
    else:
        app.state.db_available = True
    yield
    await async_engine.dispose()


def create_application() -> FastAPI:
    """Factory for the FastAPI app; keeps main.py thin and testable."""
    settings = get_settings()
    app = FastAPI(
        title="Smart Interview Preparation Platform",
        description="AI Coach for interview preparation",
        version="1.0.0",
        lifespan=lifespan,
        docs_url="/docs" if settings.debug else None,
        redoc_url="/redoc" if settings.debug else None,
    )

    # CORS for decoupled frontend (React)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://localhost:3000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Ensure all 500s return JSON (middleware catches what exception_handler might miss)
    @app.middleware("http")
    async def catch_all_exception_middleware(request: Request, call_next):
        try:
            return await call_next(request)
        except Exception as exc:
            logger.exception("Unhandled exception in request: %s", exc)
            detail = str(exc) if settings.debug else "Internal server error"
            return JSONResponse(
                status_code=500,
                content={"detail": detail, "code": "INTERNAL_ERROR"},
            )

    # Centralized error handling: map domain exceptions to HTTP responses
    @app.exception_handler(AppError)
    async def app_error_handler(request: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.detail, "code": exc.code},
        )

    @app.exception_handler(IntegrityError)
    async def integrity_error_handler(request: Request, exc: IntegrityError) -> JSONResponse:
        """Turn DB unique constraint violations into 422 (e.g. email already registered)."""
        return JSONResponse(
            status_code=422,
            content={"detail": "Email already registered", "code": "VALIDATION_ERROR"},
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        """Ensure 500 responses always have a JSON body; log the traceback."""
        logger.exception("Unhandled exception: %s", exc)
        detail = str(exc) if settings.debug else "Internal server error"
        return JSONResponse(
            status_code=500,
            content={"detail": detail, "code": "INTERNAL_ERROR"},
        )

    app.include_router(api_router, prefix=settings.api_v1_prefix)
    return app


app = create_application()
