from fastapi import APIRouter
from pydantic import BaseModel
from services.ai_service import generate_unified_news_intelligence

router = APIRouter(prefix="/api/ai", tags=["Advanced AI Matrix"])

class NewsAnalysisRequest(BaseModel):
    article_text: str

@router.post("/deep-analysis")
async def perform_deep_intel_analysis(request: NewsAnalysisRequest):
    """
    Exposes the Week 10 advanced multi-level AI analysis.
    This endpoint returns exactly what the frontend requires to populate
    the multi-language dynamic workspaces.
    """
    result = await generate_unified_news_intelligence(request.article_text)
    return result
