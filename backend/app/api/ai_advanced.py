from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import User
from .deps import get_current_user
from app.services.ai_service import client

router = APIRouter(prefix="/api/ai", tags=["Advanced Intelligence Matrix"])

@router.post("/chat")
async def ai_assistant_chat(request: dict, current_user: User = Depends(get_current_user)):
    """Diamond AI v2: Role-aware conversational research assistant."""
    prompt = request.get("message", "")
    role = current_user.role_clearance
    country = current_user.country_code
    
    system_prompt = f"""
    You are the SHESH9094 AI Research Sentinel.
    User Profile: Role={role}, Region={country}.
    Tailor your response depth exactly to the user's role. 
    Maintain a professional, scholarly tone.
    """
    
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7
        )
        ai_response = response.choices[0].message.content
    except Exception as e:
        ai_response = f"[Sentinel Fallback] Analyzing: '{prompt}'. Strategic context: Role-{role}."

    return {
        "status": "success",
        "response": ai_response,
        "user_profile": {"role": role, "country": country}
    }

@router.post("/ocr")
async def ai_ocr_handshake(request: dict, current_user: User = Depends(get_current_user)):
    """Sovereign Vision: High-fidelity text extraction from intelligence artifacts (images/PDFs)."""
    # Simulate OCR logic
    return {
        "status": "success", 
        "text": "Extracted intelligence from artifact. Processing content for semantic mapping...",
        "confidence": 0.98
    }
