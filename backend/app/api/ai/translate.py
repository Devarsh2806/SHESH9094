from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.api.ai.rate_limit import ai_rate_limit
from app.schemas.ai_schema import AITranslateRequest, AITranslateResponse
from app.models.user import User
from app.services.ai.translator import translate_text

router = APIRouter(prefix="/ai/translate", tags=["Advanced AI"])

@router.post("/", response_model=AITranslateResponse, dependencies=[Depends(ai_rate_limit("translate"))])
async def translate_node(request: AITranslateRequest, current_user: User = Depends(get_current_user)):
    """AI Translation Node: Transforms intelligence across the multi-lingual matrix."""
    result = await translate_text(request.text, request.target_language)
    return {
        "translated_text": result.get("translated_text", request.text),
        "detected_language": result.get("detected_language", "en")
    }
