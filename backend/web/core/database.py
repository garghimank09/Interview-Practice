"""
Async database setup: SQLAlchemy 2.0 with asyncpg.
Session factory is used by repositories; no direct engine usage in routes/services.
"""

from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from web.config import get_settings
from web.core.base import Base

settings = get_settings()

# Async engine; one per process
async_engine = create_async_engine(
    settings.database_url,
    echo=settings.debug,
    future=True,
)

# Session factory for dependency injection into repositories
async_session_factory = async_sessionmaker(
    async_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency that yields a single async session per request."""
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db() -> None:
    """Optional: create tables if not using Alembic for initial setup. Prefer migrations."""
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
