from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.article import Article, Category
from typing import Dict, Any, List

async def create_article(db: AsyncSession, article_data: Dict[str, Any]) -> Article:
    """
    Sovereign CRUD: Persists an intelligence artifact to the Diamond Matrix.
    Handles category mapping and deduplication.
    """
    # Check for existing article by title to prevent duplication
    result = await db.execute(select(Article).where(Article.title == article_data["title"]))
    existing = result.scalars().first()
    if existing:
        return existing

    # Create new article node
    db_article = Article(
        title=article_data["title"],
        source_url=article_data["source_url"],
        content_text=article_data.get("content_text", ""),
        source_id=article_data.get("source_id"),
        ai_summary=article_data.get("ai_summary") or article_data.get("summary"),
        summary_school=article_data.get("summary_school"),
        summary_expert=article_data.get("summary_expert"),
        bias_score=article_data.get("bias_score", 0),
        credibility=article_data.get("credibility", 90),
        published_at=article_data.get("published_at")
    )
    
    db.add(db_article)
    await db.flush() # Get ID
    
    return db_article
