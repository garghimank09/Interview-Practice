"""Centralized application errors with consistent HTTP mapping."""

from typing import Any, Optional


class AppError(Exception):
    """Base exception for domain/API errors; mapped to HTTP in main.py."""

    def __init__(
        self,
        detail: str,
        status_code: int = 500,
        code: Optional[str] = None,
        **kwargs: Any,
    ) -> None:
        self.detail = detail
        self.status_code = status_code
        self.code = code or "INTERNAL_ERROR"
        super().__init__(detail, **kwargs)


class NotFoundError(AppError):
    """Resource not found (404)."""

    def __init__(self, detail: str = "Resource not found", **kwargs: Any) -> None:
        super().__init__(detail=detail, status_code=404, code="NOT_FOUND", **kwargs)


class UnauthorizedError(AppError):
    """Authentication required or invalid (401)."""

    def __init__(self, detail: str = "Unauthorized", **kwargs: Any) -> None:
        super().__init__(detail=detail, status_code=401, code="UNAUTHORIZED", **kwargs)


class ForbiddenError(AppError):
    """Insufficient permissions (403)."""

    def __init__(self, detail: str = "Forbidden", **kwargs: Any) -> None:
        super().__init__(detail=detail, status_code=403, code="FORBIDDEN", **kwargs)


class ValidationError(AppError):
    """Business or input validation error (422)."""

    def __init__(self, detail: str, **kwargs: Any) -> None:
        super().__init__(detail=detail, status_code=422, code="VALIDATION_ERROR", **kwargs)
