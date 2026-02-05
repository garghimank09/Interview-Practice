"""Shared dependencies: DB session, current user from JWT."""

from typing import Annotated
from uuid import UUID

from fastapi import Depends, Header
from sqlalchemy.ext.asyncio import AsyncSession

from web.core.database import get_db
from web.core.exceptions import UnauthorizedError
from web.core.security import decode_access_token

# Type alias for injected session
DbSession = Annotated[AsyncSession, Depends(get_db)]


async def get_current_user_id(
    authorization: Annotated[str | None, Header()] = None,
) -> UUID:
    """Extract and validate JWT from Authorization header; return user id. Raises 401 if missing/invalid."""
    if not authorization or not authorization.startswith("Bearer "):
        raise UnauthorizedError("Missing or invalid Authorization header")
    token = authorization.removeprefix("Bearer ").strip()
    payload = decode_access_token(token)
    if not payload or payload.get("type") != "access":
        raise UnauthorizedError("Invalid or expired token")
    sub = payload.get("sub")
    if not sub:
        raise UnauthorizedError("Invalid token payload")
    try:
        return UUID(sub)
    except ValueError:
        raise UnauthorizedError("Invalid token subject")
