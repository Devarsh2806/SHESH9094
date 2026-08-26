import logging
from urllib.parse import urlparse, parse_qsl, urlencode, urlunparse

import sqlalchemy
from fastapi import Request
from sqlalchemy.ext.asyncio import (
    create_async_engine,
    AsyncSession,
    async_sessionmaker,
)
from sqlalchemy.orm import declarative_base

from app.core.config import settings


logger = logging.getLogger(__name__)


# ============================================================
# SHESH9094 — NEON POSTGRESQL DATABASE ENGINE
# ============================================================
#
# Production database:
#   Neon PostgreSQL
#
# Driver:
#   SQLAlchemy Async + asyncpg
#
# Database flow:
#
#   FastAPI
#       ↓
#   SQLAlchemy Async
#       ↓
#   asyncpg
#       ↓
#   Neon PostgreSQL
#
# Neon is the production PostgreSQL provider.
# Local PostgreSQL is reserved for optional development use.
# SQLite is not used by this production database module.
# ============================================================


DATABASE_URL = settings.DATABASE_URL


# ============================================================
# REMOVE sslmode FROM URL
# ============================================================
#
# asyncpg expects SSL configuration through connect_args.
#
# Neon connection strings commonly contain:
#
#   ?sslmode=require
#
# SQLAlchemy/asyncpg can receive that parameter incorrectly,
# producing:
#
#   TypeError: connect() got an unexpected keyword argument
#   'sslmode'
#
# Therefore we remove sslmode from the URL and explicitly
# enable TLS below.
# ============================================================

_parsed_url = urlparse(DATABASE_URL)

_clean_query = [
    (key, value)
    for key, value in parse_qsl(
        _parsed_url.query,
        keep_blank_values=True,
    )
    if key.lower() != "sslmode"
]

DATABASE_URL = urlunparse(
    _parsed_url._replace(
        query=urlencode(_clean_query)
    )
)


# ============================================================
# VERIFY NEON HOST
# ============================================================

_parsed_database_url = urlparse(DATABASE_URL)

_database_host = (
    _parsed_database_url.hostname or ""
).lower()

if ".neon.tech" not in _database_host:
    raise RuntimeError(
        "SHESH9094 database configuration error: "
        "DATABASE_URL does not point to a Neon PostgreSQL host."
    )


# ============================================================
# DATABASE CONNECTION LOGGING
# ============================================================
#
# Credentials are NEVER logged.
# ============================================================

_host_for_log = (
    DATABASE_URL.split("@", 1)[-1]
    if "@" in DATABASE_URL
    else DATABASE_URL
)

logger.info(
    "Database engine configured | provider=Neon PostgreSQL | "
    "driver=asyncpg | target=%s",
    _host_for_log,
)


# ============================================================
# SAFETY GUARDS
# ============================================================

assert DATABASE_URL.startswith(
    "postgresql+asyncpg://"
), (
    "DATABASE_URL must use the asyncpg driver. "
    f"Got: {DATABASE_URL[:40]}"
)

assert "sqlite" not in DATABASE_URL.lower(), (
    "SQLite is not allowed in the production database engine."
)


# ============================================================
# ASYNCPG / NEON CONNECTION SETTINGS
# ============================================================
#
# Neon requires TLS.
#
# timeout:
#   TCP connection timeout.
#
# ssl=True:
#   Explicit TLS connection.
# ============================================================

_connect_args = {
    "timeout": 5,
    "ssl": True,
}


# ============================================================
# SQLALCHEMY ASYNC ENGINE
# ============================================================
#
# pool_size:
#   Number of persistent connections.
#
# max_overflow:
#   Temporary additional connections during bursts.
#
# pool_recycle:
#   Recycle connections periodically.
#
# pool_timeout:
#   Maximum time waiting for a pool connection.
#
# pool_pre_ping:
#   Detect stale connections before use.
# ============================================================

engine = create_async_engine(
    DATABASE_URL,
    echo=False,
    pool_size=5,
    max_overflow=10,
    pool_recycle=1800,
    pool_timeout=5,
    pool_pre_ping=True,
    connect_args=_connect_args,
)


# ============================================================
# ASYNC SESSION FACTORY
# ============================================================

async_session_maker = async_sessionmaker(
    engine,
    expire_on_commit=False,
    class_=AsyncSession,
)


# ============================================================
# SQLALCHEMY DECLARATIVE BASE
# ============================================================

Base = declarative_base()


# ============================================================
# FASTAPI DATABASE DEPENDENCY
# ============================================================

async def get_db(request: "Request"):
    """
    Provide an async SQLAlchemy session.

    If the startup database health check failed, return HTTP 503
    instead of allowing a raw database exception to become HTTP 500.
    """

    from fastapi import HTTPException

    db_healthy = getattr(
        getattr(request.app, "state", None),
        "db_healthy",
        True,
    )

    if not db_healthy:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "Database unavailable",
                "message": (
                    "The Neon PostgreSQL database is currently "
                    "unreachable. Database-dependent endpoints "
                    "are temporarily unavailable."
                ),
                "retry_after": 30,
            },
        )

    async with async_session_maker() as session:
        yield session


# ============================================================
# DATABASE HEALTH CHECK
# ============================================================

async def verify_db_connection() -> bool:
    """
    Verify that SHESH9094 can communicate with Neon PostgreSQL.

    Executes:
        SELECT 1

    Returns:
        True  -> Neon is reachable
        False -> connection failed
    """

    try:
        async with engine.connect() as conn:
            result = await conn.execute(
                sqlalchemy.text("SELECT 1")
            )

            value = result.scalar()

            if value != 1:
                logger.error(
                    "Neon database health check returned unexpected result: %s",
                    value,
                )
                return False

        logger.info(
            "Database connection verified | provider=Neon PostgreSQL"
        )

        return True

    except Exception as exc:
        logger.error(
            "Neon PostgreSQL connection FAILED: %s",
            exc,
        )
        return False
