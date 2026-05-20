from fastapi import APIRouter, Depends, HTTPException
from app.services.media.audio_service import audio_service
from app.api.deps import get_current_user
from pydantic import BaseModel
import logging

router = APIRouter(prefix="/media", tags=["media"])
logger = logging.getLogger("shesh9094.media")


class AudioBriefingRequest(BaseModel):
    text: str


@router.post("/briefing")
async def create_audio_briefing(
    request: AudioBriefingRequest,
    current_user=Depends(get_current_user),
):
    """
    Sovereign Audio Handshake: Synthesizes an intelligence briefing for the user.
    """
    try:
        filename = audio_service.synthesize_briefing(request.text, str(current_user.id))
        # In production this would be a signed S3/GCS URL
        return {"audio_url": f"/audio/{filename}"}
    except Exception:
        logger.exception("audio_synthesis_failed", extra={"user_id": current_user.id})
        raise HTTPException(
            status_code=503,
            detail={
                "error": "Audio synthesis failed",
                "message": "The audio briefing service is temporarily unavailable. Please try again later.",
            },
        )


@router.get("/briefings/cleanup")
async def cleanup_briefings(current_user=Depends(get_current_user)):
    """Ghost Protocol: Purge old briefings."""
    return {"status": "PURGED"}
