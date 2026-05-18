from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.models import User, UserProfile, UserSettings, ActivityLog
from app.schemas.user_schema import UserSettings as SettingsSchema, UserSettingsUpdate, UserUpdate
from .deps import get_current_user

router = APIRouter(prefix="/user", tags=["User Management"])


@router.get("/profile")
async def get_profile(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Personal Node Retrieval: Returns the user's intelligence profile and bio."""
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
    profile = result.scalars().first()
    return {
        "success": True,
        "data": {
            "user": {
                "id": current_user.id,
                "full_name": current_user.full_name,
                "email": current_user.email,
                "role": current_user.role_clearance,
                "is_active": current_user.is_active,
                "is_admin": current_user.is_admin,
                "is_premium": current_user.is_premium,
            },
            "profile": {
                "bio": profile.bio if profile else None,
                "avatar_url": profile.avatar_url if profile else None,
                "selected_goal": profile.selected_goal if profile else None,
                "exam_focus": profile.exam_focus if profile else None,
                "state_focus": profile.state_focus if profile else None,
            } if profile else None,
        }
    }


@router.put("/profile")
async def update_profile(data: UserUpdate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Node Calibration: Updates user profile fields via validated schema."""
    if data.full_name is not None:
        current_user.full_name = data.full_name
    if data.preferred_language is not None:
        current_user.preferred_language = data.preferred_language
    if data.state_focus is not None:
        current_user.state_focus = data.state_focus
    if data.role_clearance is not None:
        current_user.role_clearance = data.role_clearance

    await db.commit()
    return {"success": True, "data": {"message": "Profile updated successfully."}}


# Keep legacy POST /update for backward compatibility
@router.post("/update")
async def update_profile_legacy(data: UserUpdate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Legacy endpoint — redirects to PUT /profile."""
    if data.full_name is not None:
        current_user.full_name = data.full_name
    await db.commit()
    return {"success": True, "data": {"message": "Identity node updated."}}


@router.get("/settings", response_model=SettingsSchema)
async def get_settings(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Parameter Retrieval: Returns the active configuration matrix."""
    result = await db.execute(select(UserSettings).where(UserSettings.user_id == current_user.id))
    settings = result.scalars().first()
    if not settings:
        settings = UserSettings(user_id=current_user.id)
        db.add(settings)
        await db.commit()
        await db.refresh(settings)
    return settings


@router.put("/settings", response_model=SettingsSchema)
async def update_settings(data: UserSettingsUpdate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Parameter Lock: Commits new intelligence parameters to the registry."""
    result = await db.execute(select(UserSettings).where(UserSettings.user_id == current_user.id))
    settings = result.scalars().first()
    if not settings:
        settings = UserSettings(user_id=current_user.id)
        db.add(settings)

    settings.theme_preset = data.theme_preset or settings.theme_preset
    settings.focus_mode = data.focus_mode if data.focus_mode is not None else settings.focus_mode
    settings.ai_summary_level = data.ai_summary_level or settings.ai_summary_level

    if data.country_code:
        current_user.country_code = data.country_code
    if data.preferred_language:
        current_user.preferred_language = data.preferred_language

    await db.commit()
    await db.refresh(settings)
    return settings


@router.get("/activity")
async def get_activity(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Neural Traces: Returns the user's action logs and streak history."""
    result = await db.execute(
        select(ActivityLog)
        .where(ActivityLog.user_id == current_user.id)
        .order_by(ActivityLog.created_at.desc())
        .limit(50)
    )
    logs = result.scalars().all()
    return {
        "success": True,
        "data": [
            {
                "id": log.id,
                "action_type": log.action_type,
                "created_at": log.created_at.isoformat() if log.created_at else None,
            }
            for log in logs
        ]
    }


@router.get("/registry")
async def get_user_registry(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Legacy registry — admin route now at /api/admin/users."""
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Administrative clearance required.")

    result = await db.execute(select(User).order_by(User.created_at.desc()))
    users = result.scalars().all()

    return {
        "success": True,
        "data": [
            {
                "id": u.id,
                "full_name": u.full_name or "Aspirant",
                "email": u.email,
                "role": u.role_clearance,
                "is_active": u.is_active,
                # Convert datetime → ISO string to prevent JSON serialization error
                "joined_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in users
        ]
    }
