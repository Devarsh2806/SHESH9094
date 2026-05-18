"""
Super Admin Guard — Single source of truth for super admin logic.

Rules:
  1. is_super_admin(email) returns True only for settings.SUPER_ADMIN_EMAIL
  2. enforce_super_admin(user) ensures the user record always has correct flags
  3. guard_super_admin_target(target) prevents any modification of the super admin

All admin routes that modify or delete users MUST call guard_super_admin_target().
"""
import logging
from fastapi import HTTPException, status
from app.core.config import settings

logger = logging.getLogger("shesh9094.superadmin")


def is_super_admin_email(email: str) -> bool:
    """True if this email is the permanent super admin."""
    return email.strip().lower() == settings.SUPER_ADMIN_EMAIL.strip().lower()


def enforce_super_admin_flags(user) -> bool:
    """
    Ensure the super admin user always has is_admin=True and is_super_admin=True.
    Returns True if any flag was corrected (caller should commit to DB).
    """
    if not is_super_admin_email(user.email):
        return False

    changed = False
    if not user.is_admin:
        user.is_admin = True
        changed = True
        logger.warning("super_admin_admin_flag_restored", extra={"email": user.email})
    if not user.is_super_admin:
        user.is_super_admin = True
        changed = True
        logger.warning("super_admin_flag_restored", extra={"email": user.email})
    if not user.is_active:
        user.is_active = True
        changed = True
        logger.warning("super_admin_active_flag_restored", extra={"email": user.email})
    return changed


def guard_super_admin_target(target_user, action: str = "modify") -> None:
    """
    Raise HTTP 403 if any operation tries to demote/ban/delete the super admin.
    Call this before ANY modification or deletion of a user.
    """
    if is_super_admin_email(target_user.email):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"The super admin account cannot be {action}d. This is an immutable system account.",
        )


def guard_super_admin_field_change(target_user, data) -> None:
    """
    Raise HTTP 403 if the update payload tries to strip is_admin or is_active
    from the super admin.
    """
    if not is_super_admin_email(target_user.email):
        return

    if getattr(data, "is_admin", None) is False:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot remove admin privileges from the super admin account.",
        )
    if getattr(data, "is_active", None) is False:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot deactivate the super admin account.",
        )
    if getattr(data, "is_super_admin", None) is False:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot remove super admin status.",
        )
