from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.api.ai.rate_limit import ai_rate_limit
from app.models.user import User
from app.schemas.ai_schema import AIChatRequest, AIChatResponse
from app.services.ai.assistant import get_ai_assistant_reply

router = APIRouter(prefix="/ai/assistant", tags=["Advanced AI"])

@router.post("/chat", response_model=AIChatResponse, dependencies=[Depends(ai_rate_limit("assistant"))])
async def ai_assistant_chat(request: AIChatRequest, current_user: User = Depends(get_current_user)):
    """Diamond AI: Role-aware conversational research assistant."""
    response = await get_ai_assistant_reply(
        message=request.message,
        user_role=current_user.role_clearance
    )
    return {
        "reply": response["reply"],
        "sources": []
    }
