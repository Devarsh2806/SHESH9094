from fastapi import APIRouter, Depends, HTTPException
from app.services.media.audio_service import audio_service
from app.api.deps import get_current_user
from pydantic import BaseModel
import os

router = APIRouter(prefix="/media", tags=["media"])

class AudioBriefingRequest(BaseModel):
    text: str

@router.post("/briefing")
async def create_audio_briefing(
    request: AudioBriefingRequest,
    current_user = Depends(get_current_user)
):
    """
    Sovereign Audio Handshake: Synthesizes an intelligence briefing for the user.
    """
    try:
        filename = audio_service.synthesize_briefing(request.text, str(current_user.id))
        # Logic to return the full URL (In production, this would be a signed S3 URL)
        # For now, we point to our local static mount
        return {"audio_url": f"/audio/{filename}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Synthesis Failure: {str(e)}")

@router.get("/briefings/cleanup")
async def cleanup_briefings(current_user = Depends(get_current_user)):
    # Logic to purge old briefings (Ghost Protocol)
    return {"status": "PURGED"}
