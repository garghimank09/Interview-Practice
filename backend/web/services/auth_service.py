"""Auth service: registration, login, JWT. Uses UserRepository and security helpers."""

from uuid import UUID

from web.core.exceptions import UnauthorizedError, ValidationError
from web.core.security import create_access_token, hash_password, verify_password
from web.repositories.user_repository import UserRepository
from web.schemas.auth import Token, UserCreate, UserLogin


class AuthService:
    """Handles user registration and login; returns JWT."""

    def __init__(self, user_repo: UserRepository) -> None:
        self._user_repo = user_repo

    async def register(self, payload: UserCreate) -> Token:
        """Create user and return access token."""
        existing = await self._user_repo.get_by_email(payload.email)
        if existing:
            raise ValidationError("Email already registered")
        user = await self._user_repo.create(
            email=payload.email,
            hashed_password=hash_password(payload.password),
        )
        return Token(access_token=create_access_token(user.id))

    async def login(self, payload: UserLogin) -> Token:
        """Validate credentials and return access token."""
        user = await self._user_repo.get_by_email(payload.email)
        if not user or not verify_password(payload.password, user.hashed_password):
            raise UnauthorizedError("Invalid email or password")
        return Token(access_token=create_access_token(user.id))
