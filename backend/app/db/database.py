"""
SQLAlchemy engine / session setup.

Works out of the box with SQLite (zero config) and transparently supports
Postgres if DATABASE_URL is switched in .env -- no code changes needed.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings

# SQLite needs this connect_arg when used from multiple threads (FastAPI's
# threadpool for sync endpoints). Postgres does not need it.
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(settings.DATABASE_URL, connect_args=connect_args, echo=False, future=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)


class Base(DeclarativeBase):
    """Shared declarative base for all ORM models."""
    pass


def get_db():
    """FastAPI dependency that yields a DB session and always closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create all tables. Called once on app startup (dev-friendly, no Alembic required to run)."""
    # Import models so they're registered on Base.metadata before create_all runs.
    from app.models import user, report, resource  # noqa: F401
    Base.metadata.create_all(bind=engine)