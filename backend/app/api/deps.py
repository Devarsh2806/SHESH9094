import logging
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.database import get_db
from app.models.user import User
from app.core.config import settings
from app.core.super_admin import enforce_super_admin_flags, is_super_admin_email
from app.core.token_blacklist import blacklist

logger = logging.getLogger("shesh9094.auth")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)


async def get_current_user(
    db: AsyncSession = Depends(get_db),
    token: str = Depends(oauth2_scheme),
) -> User:
    """Validate JWT and resolve to a live DB user row. Auto-enforces super admin flags."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    # ── P0-3: Revocation check — reject blacklisted tokens before any decode ──
    if blacklist.is_revoked(token):
        logger.warning("jwt_revoked", extra={"event": "auth_fail", "reason": "token_revoked"})
        raise credentials_exception

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: Optional[str] = payload.get("sub")
        if email is None:
            logger.warning("jwt_missing_sub", extra={"event": "auth_fail", "reason": "missing_sub"})
            raise credentials_exception
    except (JWTError, ValueError):
        logger.warning("jwt_invalid", extra={"event": "auth_fail", "reason": "invalid_token"})
        raise credentials_exception

    result = await db.execute(select(User).where(User.email == email))
    user = result.scalars().first()

    if user is None:
        logger.warning("user_not_found", extra={"event": "auth_fail", "reason": "no_db_row", "email": email})
        raise credentials_exception

    # Auto-enforce super admin flags on every authenticated request
    # This ensures the super admin cannot be permanently locked out even if DB is tampered
    if is_super_admin_email(user.email):
        changed = enforce_super_admin_flags(user)
        if changed:
            await db.commit()
            await db.refresh(user)

    return user


async def get_optional_user(
    db: AsyncSession = Depends(get_db),
    token: Optional[str] = Depends(oauth2_scheme_optional),
) -> Optional[User]:
    """Validated user if Bearer token present and valid; otherwise None (no 401)."""
    if not token:
        return None
    if blacklist.is_revoked(token):
        return None
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: Optional[str] = payload.get("sub")
        if email is None:
            return None
    except (JWTError, ValueError):
        return None
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalars().first()
    if user is None:
        return None
    if is_super_admin_email(user.email):
        changed = enforce_super_admin_flags(user)
        if changed:
            await db.commit()
            await db.refresh(user)
    return user


async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Contact support.",
        )
    return current_user


async def get_current_admin(
    current_user: User = Depends(get_current_active_user),
) -> User:
    """Requires: valid JWT + is_active + is_admin."""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrative clearance required.",
        )
    return current_user


async def get_current_super_admin(
    current_user: User = Depends(get_current_active_user),
) -> User:
    """Requires: valid JWT + is_active + is_super_admin. Only for the permanent super admin."""
    if not current_user.is_super_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Super admin clearance required. This action is restricted to the system owner.",
        )
    return current_user
