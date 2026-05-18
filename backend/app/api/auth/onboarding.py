from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
import json
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User, UserProfile, UserSettings
from typing import Dict, Any

ROLE_MAP = {
    # Core Roles
    'ASPIRANT': 'ASPIRANT',
    'RESEARCHER': 'RESEARCHER',
    'EDUCATOR': 'EDUCATOR',
    'STUDENT': 'STUDENT',
    'EXPERT': 'EXPERT',
    
    # Specific Domains
    'DEFENCE': 'RESEARCHER',
    'CIVIL_SERVICES': 'ASPIRANT',
    'ACADEMIC': 'STUDENT',
    
    # Defaults
    'GENERAL': 'ASPIRANT',
    'CITIZEN': 'ASPIRANT'
}

router = APIRouter(prefix="/onboarding", tags=["Diamond Onboarding"])

@router.post("/calibrate")
async def calibrate_identity(data: Dict[str, Any], current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Diamond Calibration: Full 8-step wizard data persistence node."""
    try:
        # Update Profile
        result = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
        profile_res = result.scalar_one_or_none()
        
        if not profile_res:
            profile_res = UserProfile(user_id=current_user.id)
            db.add(profile_res)
            await db.flush()

        profile_res.selected_goal = data.get("goal")
        # Store complex nodes as JSON strings for database resilience
        profile_res.interest_map = json.dumps(data.get("interests", []))
        profile_res.language_matrix = json.dumps([data.get("language", "English")])
        profile_res.exam_focus = data.get("exam")
        profile_res.state_focus = data.get("state") or data.get("country") # Fallback if state is missing
        
        # Update User core metadata
        # Map wizard role choices to valid clearance levels — prevents loop back to onboarding
        role_input = (data.get("role") or "GENERAL").upper()
        current_user.role_clearance = ROLE_MAP.get(role_input, "ASPIRANT")
        current_user.onboarding_completed = True
        
        current_user.country_code = data.get("country", current_user.country_code) or "IN"
        current_user.preferred_language = data.get("language", current_user.preferred_language) or "English"
        
        # Update Settings
        result_settings = await db.execute(select(UserSettings).where(UserSettings.user_id == current_user.id))
        settings_res = result_settings.scalar_one_or_none()
        
        if not settings_res:
            settings_res = UserSettings(user_id=current_user.id, theme_preset=data.get("theme", "diamond"))
            db.add(settings_res)
        else:
            settings_res.theme_preset = data.get("theme", "diamond")
            
        await db.commit()
        await db.refresh(current_user)
        
        return {
            "status": "success",
            "message": "Intelligence node calibrated successfully.",
            "user": {
                "id": current_user.id,
                "role_clearance": current_user.role_clearance,
                "theme": settings_res.theme_preset if settings_res else "diamond"
            }
        }
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"Calibration failure: {str(e)}")

@router.get("/status")
async def get_onboarding_status(current_user: User = Depends(get_current_user)):
    """Health check for user onboarding progress."""
    return {
        "is_calibrated": current_user.role_clearance not in ["INITIALIZING_NODE", None],
        "current_step": 8 if current_user.role_clearance not in ["INITIALIZING_NODE", None] else 1
    }
