import logging
from pathlib import Path
from typing import Optional

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)


# ============================================================
# SHESH9094 — CENTRAL APPLICATION CONFIGURATION
# ============================================================
#
# Production database policy:
#   PostgreSQL on Neon
#
# Database driver:
#   SQLAlchemy Async + asyncpg
#
# Important:
#   - SQLite is NOT allowed as the application database.
#   - Local PostgreSQL is NOT the production database.
#   - Neon is the only production PostgreSQL provider.
#   - Neon is the single production PostgreSQL provider.
#
# Test suites may use isolated SQLite independently through
# their own test configuration. That does not affect production.
# ============================================================


# Resolve backend/.env relative to this file.
_ENV_PATH = Path(__file__).resolve().parents[2] / ".env"

if not _ENV_PATH.exists():
    raise RuntimeError(
        f"[config] .env file not found at expected path: {_ENV_PATH}\n"
        "Create backend/.env before starting SHESH9094."
    )


class Settings(BaseSettings):
    # --------------------------------------------------------
    # Application
    # --------------------------------------------------------
    PROJECT_NAME: str = "SHESH9094 Diamond AI"
    VERSION: str = "3.0.0"
    API_V1_STR: str = "/api"

    # --------------------------------------------------------
    # Authentication / JWT
    # --------------------------------------------------------
    SECRET_KEY: str = "MUST_SET_IN_ENV_DO_NOT_USE_THIS"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    # --------------------------------------------------------
    # DATABASE
    # --------------------------------------------------------
    #
    # IMPORTANT:
    # The real value MUST come from backend/.env.
    #
    # Expected format:
    #
    # postgresql://USER:PASSWORD@EP-HOST.neon.tech/neondb?sslmode=require
    #
    # config.py automatically converts:
    #   postgresql://
    #
    # into:
    #   postgresql+asyncpg://
    #
    DATABASE_URL: str = ""

    # --------------------------------------------------------
    # AI / News APIs
    # --------------------------------------------------------
    GOOGLE_API_KEY: Optional[str] = None
    GROQ_API_KEY: Optional[str] = None
    HUGGINGFACE_API_KEY: Optional[str] = None
    NEWSAPI_KEY: Optional[str] = None
    NEWSDATA_API_KEY: Optional[str] = None
    MEDIASTACK_API_KEY: Optional[str] = None

    # --------------------------------------------------------
    # Payments / Search
    # --------------------------------------------------------
    PAYMENT_GATEWAY_SECRET: str = "SHESH9094_PAYMENT_REPLACE_IN_PROD"
    SEARCH_ENGINE_URL: Optional[str] = None

    # --------------------------------------------------------
    # CORS
    # --------------------------------------------------------
    ALLOWED_ORIGINS: str = (
        "http://localhost:5173,"
        "http://127.0.0.1:5173,"
        "http://localhost:3000"
    )

    # --------------------------------------------------------
    # Permanent Super Admin
    # --------------------------------------------------------
    #
    # This account is automatically protected by the
    # authentication dependency layer.
    #
    SUPER_ADMIN_EMAIL: str = "devmontu.43@gmail.com"

    # --------------------------------------------------------
    # Optional Redis
    # --------------------------------------------------------
    #
    # Redis is NOT the primary database.
    # Leave empty unless Redis is intentionally configured.
    #
    REDIS_URL: Optional[str] = None

    # ========================================================
    # VALIDATORS
    # ========================================================

    @field_validator("SECRET_KEY")
    @classmethod
    def validate_secret_key(cls, value: str) -> str:
        """Reject missing, placeholder, or weak JWT secrets."""

        weak_patterns = [
            "REPLACE",
            "PLACEHOLDER",
            "CHANGE",
            "SECRET",
            "DEFAULT",
            "shesh9094",
            "SHESH9094",
            "diamond",
            "DIAMOND",
            "MUST_SET",
            "YOUR_",
        ]

        for pattern in weak_patterns:
            if pattern.lower() in value.lower():
                raise ValueError(
                    f"SECRET_KEY contains forbidden weak pattern '{pattern}'. "
                    "Generate a secure key with:\n"
                    'python -c "import secrets; print(secrets.token_hex(32))"'
                )

        if len(value) < 32:
            raise ValueError(
                f"SECRET_KEY is too short ({len(value)} characters). "
                "Minimum required length is 32 characters."
            )

        return value

    @field_validator("DATABASE_URL")
    @classmethod
    def validate_database_url(cls, value: str) -> str:
        """
        Validate and normalize the production PostgreSQL URL.

        SHESH9094 production database policy:
            Neon PostgreSQL only.
        """

        if not value:
            raise ValueError(
                "DATABASE_URL is missing. "
                "Set the real Neon PostgreSQL connection string in backend/.env."
            )

        lowered = value.lower()

        # ----------------------------------------------------
        # Absolutely reject SQLite
        # ----------------------------------------------------
        if "sqlite" in lowered:
            raise ValueError(
                "SQLite is not allowed as the SHESH9094 application database. "
                "Use the Neon PostgreSQL DATABASE_URL."
            )

        # ----------------------------------------------------
        # Reject MySQL / MongoDB style databases
        # ----------------------------------------------------
        forbidden_schemes = (
            "mysql://",
            "mysql+",
            "mongodb://",
            "mongodb+",
        )

        if lowered.startswith(forbidden_schemes):
            raise ValueError(
                "Unsupported database provider. "
                "SHESH9094 requires Neon PostgreSQL."
            )

        # ----------------------------------------------------
        # Normalize PostgreSQL URL for asyncpg
        # ----------------------------------------------------
        if value.startswith("postgres://"):
            value = value.replace(
                "postgres://",
                "postgresql+asyncpg://",
                1,
            )

        elif value.startswith("postgresql://"):
            value = value.replace(
                "postgresql://",
                "postgresql+asyncpg://",
                1,
            )

        elif not value.startswith("postgresql+asyncpg://"):
            raise ValueError(
                "DATABASE_URL must use PostgreSQL with asyncpg. "
                "Expected postgresql:// or postgresql+asyncpg://."
            )

        # ----------------------------------------------------
        # Enforce Neon as the production database provider
        # ----------------------------------------------------
        #
        # Neon hosts normally contain:
        #   .neon.tech
        #
        # This prevents an accidental connection to an
        # unsupported PostgreSQL provider in production.
        # ----------------------------------------------------
        normalized_lower = value.lower()

        if ".neon.tech" not in normalized_lower:
            raise ValueError(
                "SHESH9094 production DATABASE_URL must point to Neon. "
                "Expected a Neon host containing '.neon.tech'."
            )

        return value

    # ========================================================
    # PYDANTIC SETTINGS CONFIGURATION
    # ========================================================

    model_config = SettingsConfigDict(
        env_file=str(_ENV_PATH),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


# ============================================================
# LOAD SETTINGS
# ============================================================

settings = Settings()


# ============================================================
# SAFE STARTUP LOG
# ============================================================
#
# Never print username/password credentials.
# Only expose the database host/path.
# ============================================================

_masked_database_target = (
    settings.DATABASE_URL.split("@", 1)[-1]
    if "@" in settings.DATABASE_URL
    else settings.DATABASE_URL
)

logger.info(
    "Configuration loaded | database=Neon PostgreSQL | "
    "host=%s | project=%s | version=%s",
    _masked_database_target,
    settings.PROJECT_NAME,
    settings.VERSION,
)
