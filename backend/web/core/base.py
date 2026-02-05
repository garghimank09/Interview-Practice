"""Declarative base for SQLAlchemy models. No engine/config here so Alembic can import safely."""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Shared declarative base for all models."""

    pass
