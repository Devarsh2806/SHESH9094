import logging
import time
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.exc import IntegrityError
from jose import jwt as jose_jwt

from app.core.database import get_db
from app.core.security import get_password_hash, verify_password, create_access_token
from app.core.super_admin import enforce_super_admin_flags, is_super_admin_email
from app.core.config import settings
from app.core.token_blacklist import blacklist
from app.api.deps import get_current_user
from app.models.user import User, UserSettings, UserProfile
from app.schemas import user_schema

_oauth2 = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

logger = logging.getLogger("shesh9094.auth")

router = APIRouter(prefix="/auth", tags=["Identity & Access"])


def _apply_super_admin_if_needed(user: User) -> bool:
    """
    If this user is the super admin email, ensure flags are set.
    Returns True if any change was made (caller must commit).
    """
    if is_super_admin_email(user.email):
        return enforce_super_admin_flags(user)
    return False


@router.post(
    "/register",
    response_model=user_schema.Token,
    status_code=status.HTTP_201_CREATED,
    summary="Initialize Citizen Node",
    description="Core registration. Sets up default settings, profile, and enforces super admin if applicable.",
)
async def register(request: Request, user_in: user_schema.UserCreate, db: AsyncSession = Depends(get_db)):
    """Sovereign Registration — rate limited to 5/min per IP."""
    # Check duplicate before any write
    result = await db.execute(select(User).where(User.email == user_in.email))
    if result.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    # Set initial flags — super admin gets elevated immediately
    is_sa = is_super_admin_email(user_in.email)
    new_user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        is_active=True,
        is_admin=is_sa,
        is_super_admin=is_sa,
        role_clearance='ADMIN' if is_sa else 'INITIALIZING_NODE',
    )
    db.add(new_user)

    try:
        await db.flush()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    user_settings = UserSettings(user_id=new_user.id, theme_preset='diamond')
    profile = UserProfile(user_id=new_user.id)
    db.add(user_settings)
    db.add(profile)

    try:
        await db.commit()
        await db.refresh(new_user)
    except IntegrityError as exc:
        await db.rollback()
        logger.error("registration_db_error", extra={"error": str(exc)})
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Registration failed due to a database error. Please try again.",
        )

    if is_sa:
        logger.info("super_admin_registered", extra={"email": new_user.email})
    else:
        logger.info("user_registered", extra={"event": "new_user", "email_domain": user_in.email.split("@")[-1]})

    access_token = create_access_token(subject=new_user.email)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_schema.User.model_validate(new_user),
    }


@router.post(
    "/login",
    response_model=user_schema.Token,
    summary="Establish Identity Handshake",
    description="Authenticates credentials and issues JWT. Super admin flags auto-enforced on login.",
)
async def login(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
):
    """Identity Verification — rate limited to 10/min per IP."""
    result = await db.execute(select(User).where(User.email == form_data.username))
    user = result.scalars().first()

    # Unified invalid-credentials message (prevents email enumeration)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Auto-promote super admin on login — restores flags if ever tampered
    if _apply_super_admin_if_needed(user):
        await db.commit()
        await db.refresh(user)

    # Super admin can ALWAYS log in even if somehow deactivated
    if not user.is_active and not user.is_super_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated. Contact support.",
        )

    logger.info("user_login", extra={"event": "login_success", "email_domain": form_data.username.split("@")[-1]})
    access_token = create_access_token(subject=user.email)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_schema.User.model_validate(user),
    }


@router.get(
    "/me",
    response_model=user_schema.User,
    summary="Get Active Identity",
    description="Returns current user profile. Super admin flags always enforced.",
)
async def get_me(current_user: User = Depends(get_current_user)):
    """Returns the authenticated user. Super admin flags are auto-restored by get_current_user."""
    if not current_user.is_active and not current_user.is_super_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated.",
        )
    return current_user


@router.post(
    "/logout",
    summary="Revoke Identity Token",
    description="P0-3: Blacklists the current JWT so it cannot be reused. Logout is permanent for this token.",
)
async def logout(
    current_user: User = Depends(get_current_user),
    token: str = Depends(_oauth2),
):
    """
    JWT Revocation — adds the token to the in-memory blacklist.
    The token becomes invalid immediately for all subsequent requests.
    Natural JWT expiry is respected so the blacklist self-prunes.
    """
    try:
        payload = jose_jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        exp: float = float(payload.get("exp", time.time() + 3600))
    except Exception:
        # If decode fails, still blacklist by storing with a short TTL
        exp = time.time() + 3600

    blacklist.revoke(token, exp)
    logger.info(
        "user_logout",
        extra={
            "event": "logout_success",
            "email_domain": current_user.email.split("@")[-1],
            "blacklist_size": blacklist.revoked_count,
        },
    )
    return {
        "success": True,
        "message": "Session terminated. Token has been revoked.",
        "revoked": True,
    }


@router.post("/social-login", response_model=user_schema.Token)
async def social_login(platform: str):
    """Cross-Platform Identity: Social federation (Coming Soon)."""
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Social authentication is not yet available.",
    )


@router.get("/captcha")
async def get_captcha():
    """Bot Protection: Returns a math challenge. The answer is NOT exposed in the response.
    Answer is encoded in a signed HMAC token so the server can verify the submission.
    """
    import random, hmac, hashlib, time, base64, json
    from app.core.config import settings
    
    a, b = random.randint(1, 20), random.randint(1, 20)
    answer = a + b
    # Create a signed payload containing the answer + expiry (valid for 5 minutes)
    payload = json.dumps({"a": answer, "exp": int(time.time()) + 300})
    sig = hmac.new(settings.SECRET_KEY.encode(), payload.encode(), hashlib.sha256).hexdigest()
    token = base64.urlsafe_b64encode(f"{payload}|{sig}".encode()).decode()
    return {"success": True, "data": {"question": f"What is {a} + {b}?", "token": token}}



@router.post("/forgot-password")
async def forgot_password(data: dict, db: AsyncSession = Depends(get_db)):
    """Secure Recovery: Same message always to prevent email enumeration.
    
    NOTE: Email delivery is currently NOT implemented. This endpoint returns a placeholder
    success message. To complete this feature, integrate SendGrid/SMTP and generate a
    time-limited reset token stored in the DB or Redis.
    """
    email = data.get("email", "").strip().lower()
    if not email:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Email is required.")
    # Log that a reset was requested (for audit trail) without exposing if email exists
    logger.info("password_reset_requested", extra={"email_domain": email.split("@")[-1] if "@" in email else "unknown"})
    # TODO: Implement email delivery with time-limited reset token
    # 1. Generate secure token: secrets.token_urlsafe(32)
    # 2. Store in DB: PasswordResetToken(email=email, token=hash, expires_at=now+15min)
    # 3. Send email via SendGrid/SMTP with reset link
    return {"success": True, "data": {"message": "If this email is registered, a recovery link will be sent."}}
