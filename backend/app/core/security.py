import logging
from datetime import datetime, timedelta, timezone
from typing import Any, Union
from jose import jwt
from passlib.context import CryptContext
from app.core.config import settings

logger = logging.getLogger("SHESH9094_SENTINEL")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def create_access_token(subject: Union[str, Any], expires_delta: timedelta = None) -> str:
    now = datetime.now(timezone.utc)
    expire = now + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode = {
        "sub": str(subject),
        "iat": now,           # issued-at — standard JWT claim
        "exp": expire,        # expiry
    }
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    # Mask email: log only domain part to avoid PII in logs
    masked = str(subject).split("@")[-1] if "@" in str(subject) else "***"
    logger.info("token_issued", extra={"event": "token_issued", "domain": masked})
    return encoded_jwt


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Returns True if plain_password matches the bcrypt hash. Logs failure without detail."""
    try:
        is_valid = pwd_context.verify(plain_password, hashed_password)
    except Exception:
        # Malformed hash — treat as invalid
        logger.warning("password_verify_error", extra={"event": "auth_fail", "reason": "hash_error"})
        return False
    if not is_valid:
        logger.warning("password_mismatch", extra={"event": "auth_fail", "reason": "invalid_credentials"})
    return is_valid


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)
