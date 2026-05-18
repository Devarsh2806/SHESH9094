import logging
from pathlib import Path
from pydantic import field_validator
from pydantic_settings import BaseSettings
from typing import Optional

logger = logging.getLogger(__name__)

# ── Resolve .env path relative to THIS file so it works regardless of CWD ──
_ENV_PATH = Path(__file__).resolve().parents[2] / ".env"  # backend/.env
assert _ENV_PATH.exists(), (
    f"[config] .env file NOT FOUND at expected path: {_ENV_PATH}\n"
    "Fix: ensure backend/.env exists and _ENV_PATH parents index is correct."
)


class Settings(BaseSettings):
    PROJECT_NAME: str = "SHESH9094 Diamond AI"
    VERSION: str = "3.0.0"
    API_V1_STR: str = "/api"

    SECRET_KEY: str = "MUST_SET_IN_ENV_DO_NOT_USE_THIS"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # ── Database — must use asyncpg driver ──
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost/shesh9094"

    # ── AI & News Keys ──
    GOOGLE_API_KEY: Optional[str] = None
    GROQ_API_KEY: Optional[str] = None
    HUGGINGFACE_API_KEY: Optional[str] = None
    NEWSAPI_KEY: Optional[str] = None

    # ── Secrets ──
    PAYMENT_GATEWAY_SECRET: str = "SHESH9094_PAYMENT_REPLACE_IN_PROD"
    SEARCH_ENGINE_URL: Optional[str] = None

    # ── Access Control ──
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"

    # ── Super Admin (Permanent, Immutable) ──────────────────────────────────────
    # This email ALWAYS has is_admin=True and is_super_admin=True.
    # Cannot be demoted, banned, or deleted by any other user.
    # Override via SUPER_ADMIN_EMAIL env var in production.
    SUPER_ADMIN_EMAIL: str = "devmontu.43@gmail.com"

    # ── Redis ──
    REDIS_URL: Optional[str] = None

    # ── Validate SECRET_KEY at startup — reject placeholders and weak keys ──
    @field_validator("SECRET_KEY")
    @classmethod
    def validate_secret_key(cls, v: str) -> str:
        weak_patterns = [
            "REPLACE", "PLACEHOLDER", "CHANGE", "SECRET", "DEFAULT",
            "shesh9094", "SHESH9094", "diamond", "DIAMOND", "MUST_SET",
        ]
        for pattern in weak_patterns:
            if pattern.lower() in v.lower():
                raise ValueError(
                    f"SECRET_KEY contains forbidden weak pattern '{pattern}'. "
                    "Generate a secure key: python -c \"import secrets; print(secrets.token_hex(32))\""
                )
        if len(v) < 32:
            raise ValueError(
                f"SECRET_KEY is too short ({len(v)} chars). Minimum 32 chars required. "
                "Generate: python -c \"import secrets; print(secrets.token_hex(32))\""
            )
        return v

    # ── Validate DATABASE_URL at startup — reject sqlite / wrong driver ──
    @field_validator("DATABASE_URL")
    @classmethod
    def validate_database_url(cls, v: str) -> str:
        if "sqlite" in v.lower():
            raise ValueError(
                "SQLite is not allowed. DATABASE_URL must point to a PostgreSQL instance."
            )
        if not v.startswith("postgresql+asyncpg://"):
            # Auto-normalise common variants so startup never silently breaks
            if v.startswith("postgres://"):
                v = v.replace("postgres://", "postgresql+asyncpg://", 1)
            elif v.startswith("postgresql://"):
                v = v.replace("postgresql://", "postgresql+asyncpg://", 1)
            else:
                raise ValueError(
                    f"DATABASE_URL must start with 'postgresql+asyncpg://'. Got: {v[:40]}..."
                )
        return v

    model_config = {
        "env_file": str(_ENV_PATH),
        "env_file_encoding": "utf-8",
        "case_sensitive": True,
        "extra": "ignore",  # Diamond Resiliency: Ignore unknown .env keys
    }


settings = Settings()

# ── Startup confirmation log (masks credentials) ──
_masked = settings.DATABASE_URL.split("@")[-1] if "@" in settings.DATABASE_URL else settings.DATABASE_URL
logger.info("✅ Config loaded | DB host: %s | Project: %s v%s", _masked, settings.PROJECT_NAME, settings.VERSION)
