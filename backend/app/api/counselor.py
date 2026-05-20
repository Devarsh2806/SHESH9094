import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User, ActivityLog
from app.services.ai_service import client as ai_client

router = APIRouter(prefix="/counselor", tags=["edu-ai"])
logger = logging.getLogger("SHESH9094_Counselor")


class CounselorChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=8000)
    context_article_id: Optional[int] = None


@router.get("/guidance")
async def get_sovereign_guidance(current_user: User = Depends(get_current_user)):
    """
    AI Academic Counselor: Provides personalized study guidance based on user performance.
    """
    if ai_client is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI not configured (missing GROQ_API_KEY).",
        )
    prompt = (
        f"Analyze the academic profile of user {current_user.email}. "
        "Generate a high-level strategy for UPSC / SDE placement success."
    )
    try:
        response = await ai_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}]
        )
        return {
            "status": "success",
            "guidance": response.choices[0].message.content,
            "personalized": True,
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Counseling Session Failed: %s", e)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI Counselor temporarily unavailable.",
        ) from e


@router.post("/chat")
async def counselor_chat(
    body: CounselorChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Primary chat endpoint used by the frontend (`/api/counselor/chat`).
    Uses configured LLM client; logs a short audit trail to `activity_logs`.
    """
    system = (
        "You are the SHESH9094 academic counselor. Be concise, accurate, and cite general "
        f"concepts (no fabricated case law). User role: {current_user.role_clearance}, "
        f"region: {current_user.country_code}."
    )
    if ai_client is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI not configured (missing GROQ_API_KEY).",
        )
    try:
        response = await ai_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": body.message},
            ],
            temperature=0.65,
        )
        reply = (response.choices[0].message.content or "").strip()
    except Exception as e:
        logger.exception("counselor_chat_failed")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service temporarily unavailable.",
        ) from e

    # action_type max 50 chars in schema
    preview = body.message.replace("\n", " ")[:35]
    action = f"AI:{preview}"[:50]
    db.add(ActivityLog(user_id=current_user.id, action_type=action))
    await db.commit()

    return {"reply": reply}
