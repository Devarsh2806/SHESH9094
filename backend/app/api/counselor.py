from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.services.ai_service import client as ai_client
import logging

router = APIRouter(prefix="/counselor", tags=["edu-ai"])
logger = logging.getLogger("SHESH9094_Counselor")

@router.get("/guidance")
async def get_sovereign_guidance(current_user = Depends(get_current_user)):
    """
    AI Academic Counselor: Provides personalized study guidance based on user performance.
    """
    try:
        # In production, this would pull user stats and generate a tailored response
        prompt = f"Analyze the academic profile of user {current_user.email}. Generate a high-level strategy for UPSC/SDE placement success."
        response = ai_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}]
        )
        return {
            "status": "success",
            "guidance": response.choices[0].message.content,
            "personalized": True
        }
    except Exception as e:
        logger.error(f"Counseling Session Failed: {e}")
        return {"status": "error", "message": "AI Counselor unreachable."}
