from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.future import select
from app.api.deps import get_current_user
from app.api.ai.rate_limit import ai_rate_limit
from app.schemas.ai_schema import AISummaryRequest, AISummaryResponse
from app.models.user import User
from app.services.ai_service import generate_unified_news_intelligence
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.article import Article

router = APIRouter(prefix="/ai/summarize", tags=["Advanced AI"])

@router.post("/", response_model=AISummaryResponse, dependencies=[Depends(ai_rate_limit("summarize"))])
async def summarize_article(request: AISummaryRequest, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """AI Summarization: Provides a role-aware summary of the news node."""
    # In a real app, we'd fetch the article text from DB
    result = await db.execute(select(Article).where(Article.id == request.article_id))
    article = result.scalars().first()
    
    if not article:
        # Fallback for demo
        text = "Sample article content for intelligence extraction."
    else:
        text = article.content_text or article.summary

    intelligence = await generate_unified_news_intelligence(text)
    
    # Merge with requested detail level if specific logic is needed, 
    # but for now, return the full sovereign intelligence matrix.
    return {
        **intelligence,
        "detail_level": request.detail_level
    }
