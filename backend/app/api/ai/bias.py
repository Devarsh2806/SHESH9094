from fastapi import APIRouter, Depends
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user
from app.api.ai.rate_limit import ai_rate_limit
from app.models.user import User
from app.models.article import Article
from app.services.ai.bias_detector import analyze_bias_and_framing

router = APIRouter(prefix="/ai/bias", tags=["Advanced AI"])

@router.post("/", dependencies=[Depends(ai_rate_limit("bias"))])
async def analyze_article_bias(article_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Bias Matrix: Analyzes political and ideological framing of a news node."""
    result = await db.execute(select(Article).where(Article.id == article_id))
    article = result.scalars().first()
    
    text = article.content_text or article.summary if article else "Sample text for bias mapping."
    bias_data = await analyze_bias_and_framing(text)
    
    return bias_data
