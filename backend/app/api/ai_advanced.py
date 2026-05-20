from fastapi import APIRouter, Depends, HTTPException, status

from app.models import User
from app.api.deps import get_current_user
from app.services.ai_service import client

# NOTE: api_router is mounted at /api — prefix must NOT include another /api.
router = APIRouter(prefix="/legacy-ai", tags=["Advanced Intelligence Matrix"])


@router.post("/chat")
async def legacy_ai_chat(request: dict, current_user: User = Depends(get_current_user)):
    """Legacy path: prefer POST /api/counselor/chat or /api/ai/assistant/chat."""
    prompt = request.get("message", "")
    if not isinstance(prompt, str) or not prompt.strip():
        raise HTTPException(status_code=400, detail="message is required")
    role = current_user.role_clearance
    country = current_user.country_code

    system_prompt = (
        "You are the SHESH9094 AI Research Sentinel. "
        f"User Profile: Role={role}, Region={country}. "
        "Tailor response depth to the user's role. Professional, scholarly tone."
    )

    if client is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI not configured (missing GROQ_API_KEY).",
        )
    try:
        response = await client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt},
            ],
            temperature=0.7,
        )
        ai_response = response.choices[0].message.content
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI upstream unavailable.",
        ) from e

    return {
        "status": "success",
        "response": ai_response,
        "user_profile": {"role": role, "country": country},
    }


@router.post("/ocr")
async def legacy_ai_ocr_redirect(current_user: User = Depends(get_current_user)):
    """OCR is implemented at POST /api/ocr/ingest (multipart). This route is retired."""
    raise HTTPException(
        status_code=status.HTTP_410_GONE,
        detail="Use POST /api/ocr/ingest with multipart file upload.",
    )
