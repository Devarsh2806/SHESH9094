"""
Admin API — Full CRUD for platform administration.

Protection layers:
  - All routes: JWT + is_active + is_admin (via get_current_admin)
  - Mutation routes: Super admin cannot be deleted or demoted (via guards)
  - Super admin can grant/revoke super admin to others (special route)
"""
import logging
from datetime import datetime, timezone, timedelta
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, or_

from app.core.database import get_db
from app.api.deps import get_current_admin, get_current_super_admin
from app.core.super_admin import (
    guard_super_admin_field_change,
    guard_super_admin_target,
    is_super_admin_email,
)
from app.models.user import User
from app.schemas.user_schema import AdminUserOut, AdminUserUpdate, AdminStats

logger = logging.getLogger("shesh9094.admin")

router = APIRouter(prefix="/admin", tags=["Admin"])


# ── GET /api/admin/stats ──────────────────────────────────────────────────────
@router.get("/stats", response_model=AdminStats)
async def get_stats(
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Platform-wide user statistics."""
    total = (await db.execute(select(func.count(User.id)))).scalar_one()
    active = (await db.execute(select(func.count(User.id)).where(User.is_active == True))).scalar_one()
    admins = (await db.execute(select(func.count(User.id)).where(User.is_admin == True))).scalar_one()
    premium = (await db.execute(select(func.count(User.id)).where(User.is_premium == True))).scalar_one()

    yesterday = datetime.now(timezone.utc) - timedelta(hours=24)
    new_today = (await db.execute(
        select(func.count(User.id)).where(User.created_at >= yesterday)
    )).scalar_one()

    logger.info("admin_stats_fetched", extra={"admin_id": current_admin.id})
    return AdminStats(
        total_users=total,
        active_users=active,
        admin_users=admins,
        premium_users=premium,
        new_today=new_today,
    )


# ── GET /api/admin/users ──────────────────────────────────────────────────────
@router.get("/users", response_model=List[AdminUserOut])
async def list_users(
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    search: str = Query("", max_length=100),
):
    """Paginated user list with optional email/name search."""
    if search.strip():
        pattern = f"%{search.strip()}%"
        query = (
            select(User)
            .where(or_(User.email.ilike(pattern), User.full_name.ilike(pattern)))
            .order_by(User.is_super_admin.desc(), User.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
    else:
        query = (
            select(User)
            .order_by(User.is_super_admin.desc(), User.created_at.desc())
            .offset(skip)
            .limit(limit)
        )

    result = await db.execute(query)
    return result.scalars().all()


# ── GET /api/admin/users/{user_id} ───────────────────────────────────────────
@router.get("/users/{user_id}", response_model=AdminUserOut)
async def get_user(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Single user by ID."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    return user


# ── PATCH /api/admin/users/{user_id} ─────────────────────────────────────────
@router.patch("/users/{user_id}", response_model=AdminUserOut)
async def update_user(
    user_id: int,
    data: AdminUserUpdate,
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """
    Toggle is_active, is_admin, is_premium for any user.
    Super admin is protected: cannot be demoted or deactivated.
    Only the super admin can grant/revoke is_super_admin on others.
    """
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    # Block any attempt to demote the super admin
    guard_super_admin_field_change(user, data)

    # Only super admin can grant super admin to others
    if data.is_super_admin is not None and not current_admin.is_super_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the super admin can grant or revoke super admin status.",
        )

    # Prevent any admin from demoting/deactivating themselves accidentally
    if user.id == current_admin.id:
        if data.is_active is False:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot deactivate your own account.",
            )
        if data.is_admin is False:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot remove your own admin privileges.",
            )

    # Apply changes
    if data.is_active is not None:
        user.is_active = data.is_active
    if data.is_admin is not None:
        user.is_admin = data.is_admin
    if data.is_super_admin is not None:
        user.is_super_admin = data.is_super_admin
    if data.is_premium is not None:
        user.is_premium = data.is_premium

    await db.commit()
    await db.refresh(user)

    logger.info("admin_user_updated", extra={
        "admin_id": current_admin.id,
        "target_user_id": user_id,
        "changes": data.model_dump(exclude_none=True),
    })
    return user


# ── DELETE /api/admin/users/{user_id} ────────────────────────────────────────
@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Permanently deletes a user. Super admin cannot be deleted. Irreversible."""
    if user_id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot delete your own account.",
        )

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    # Immutable super admin protection
    guard_super_admin_target(user, "delete")

    await db.delete(user)
    await db.commit()
    logger.info("admin_user_deleted", extra={"admin_id": current_admin.id, "deleted_user_id": user_id})


# ── POST /api/admin/users/{user_id}/make-admin ───────────────────────────────
@router.post("/users/{user_id}/make-admin", response_model=AdminUserOut)
async def make_admin(
    user_id: int,
    current_admin: User = Depends(get_current_super_admin),  # SECURITY: Only super admin can grant admin
    db: AsyncSession = Depends(get_db),
):
    """Grant admin privileges. Restricted to super admin only to prevent privilege escalation."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.is_admin = True
    await db.commit()
    await db.refresh(user)
    logger.info("admin_granted", extra={"admin_id": current_admin.id, "target_user_id": user_id})
    return user


# ── POST /api/admin/users/{user_id}/revoke-admin ─────────────────────────────
@router.post("/users/{user_id}/revoke-admin", response_model=AdminUserOut)
async def revoke_admin(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    """Revoke admin privileges. Cannot revoke from super admin."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    # Super admin cannot be demoted
    guard_super_admin_target(user, "demote")

    user.is_admin = False
    await db.commit()
    await db.refresh(user)
    logger.info("admin_revoked", extra={"admin_id": current_admin.id, "target_user_id": user_id})
    return user
