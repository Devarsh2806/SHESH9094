import logging
from urllib.parse import urlparse

from fastapi import Request

import sqlalchemy
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.core.config import settings

logger = logging.getLogger(__name__)

# ── SUPABASE POSTGRESQL — Production Engine ──
# URL scheme is already validated and normalised to postgresql+asyncpg:// by config.py
DATABASE_URL = settings.DATABASE_URL


def _asyncpg_use_ssl(database_url: str) -> bool:
    """TLS for cloud (Supabase, RDS, etc.); off for local/docker Postgres without SSL."""
    try:
        parsed = urlparse(
            database_url.replace("postgresql+asyncpg://", "http://", 1)
        )
    except Exception:
        return True
    host = (parsed.hostname or "").lower()
    if host in ("localhost", "127.0.0.1", "::1", "shesh9094-db"):
        return False
    return True

# ── Debug: confirm actual DB host (credentials masked) ──
_host = DATABASE_URL.split("@")[-1] if "@" in DATABASE_URL else DATABASE_URL
logger.info("🔌 Connecting to PostgreSQL | driver: asyncpg | host: %s", _host)
logger.debug("🔌 Full DATABASE_URL scheme prefix: %s", DATABASE_URL[:30])

# Guard: this should never trigger because config.py validates on startup,
# but kept as a belt-and-suspenders check.
assert "asyncpg" in DATABASE_URL, (
    f"DATABASE_URL must use the asyncpg driver. Got: {DATABASE_URL[:40]}"
)
assert "sqlite" not in DATABASE_URL.lower(), "SQLite is not allowed in this project."

# ── Production pool settings tuned for Supabase free-tier (20-connection cap) ──
#   pool_size=5           — persistent warm connections
#   max_overflow=10       — burst headroom, returned immediately after use
#   pool_recycle=1800     — recycle every 30 min before Supabase idle-timeout kills them
#   pool_timeout=3        — fail fast (3s) so tests don't hang on offline Supabase
#   connect_timeout=3     — asyncpg TCP handshake timeout
_connect_args = {"timeout": 3}
if _asyncpg_use_ssl(DATABASE_URL):
    _connect_args["ssl"] = True
else:
    _connect_args["ssl"] = False

engine = create_async_engine(
    DATABASE_URL,
    echo=False,
    pool_size=5,
    max_overflow=10,
    pool_recycle=1800,
    pool_timeout=3,           # CHANGED from 30→3: fast-fail for test environments
    pool_pre_ping=True,
    connect_args=_connect_args,
)

async_session_maker = async_sessionmaker(
    engine, expire_on_commit=False, class_=AsyncSession
)

Base = declarative_base()


async def get_db(request: "Request"):
    """
    FastAPI dependency — yields an async DB session, auto-closes on exit.

    Degraded-mode guard: if app.state.db_healthy is False (set by lifespan
    when the DB probe failed at startup), raise HTTP 503 immediately instead
    of letting asyncpg throw a raw connection error that becomes a 500.
    """
    from fastapi import HTTPException as _HTTPException
    db_healthy = getattr(getattr(request.app, "state", None), "db_healthy", True)
    if not db_healthy:
        raise _HTTPException(
            status_code=503,
            detail={
                "error": "Database unavailable",
                "message": (
                    "The database is currently unreachable. "
                    "Auth and article endpoints require DB. "
                    "RSS/AI/Market endpoints are still live."
                ),
                "retry_after": 30,
            },
        )
    async with async_session_maker() as session:
        yield session


async def verify_db_connection() -> bool:
    """
    Lightweight startup probe: runs SELECT 1 against Supabase to confirm
    connectivity before the first real request hits the application.
    Call this from your app lifespan or startup event.
    """
    try:
        async with engine.connect() as conn:
            await conn.execute(sqlalchemy.text("SELECT 1"))
        logger.info("✅ Database connection verified — Supabase PostgreSQL is reachable.")
        return True
    except Exception as exc:
        logger.error("❌ Database connection FAILED: %s", exc)
        return False