from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from database.database import get_db
from database.models import Article, Category
from services.scraper_service import fetch_rss_news
from services.ai_service import generate_ai_summary_and_bias

router = APIRouter(prefix="/api/news", tags=["AI News Pipeline"])

async def background_scrape_and_process(db: AsyncSession):
    """The central asynchronous background worker executing intense web scraping and AI evaluation entirely behind the scenes."""
    raw_articles = await fetch_rss_news()
    
    for raw_art in raw_articles:
        # Check uniqueness to prevent redundant database bloat
        existing = await db.execute(select(Article).where(Article.source_url == raw_art["source_url"]))
        if existing.scalars().first():
            continue
            
        # Trigger Heavy LLM Text Pipeline Matrix
        ai_data = await generate_ai_summary_and_bias(raw_art["content_text"])
        
        # Map or construct relational category nodes
        cat_result = await db.execute(select(Category).where(Category.name == raw_art["category_name"]))
        category = cat_result.scalars().first()
        if not category:
            category = Category(name=raw_art["category_name"])
            db.add(category)
            await db.commit()
            
        new_article = Article(
            title=raw_art["title"],
            source_url=raw_art["source_url"],
            content_text=raw_art["content_text"],
            ai_summary=ai_data["ai_summary"],
            bias_score=ai_data["bias_score"]
            # Published_at datetime parsing could be injected here
        )
        new_article.categories.append(category)
        db.add(new_article)
        
    await db.commit()

@router.post("/trigger-pipeline")
async def trigger_news_pipeline(background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """Triggers the massive web scraping & AI evaluation engine asynchronously (Non-Blocking HTTP)"""
    background_tasks.add_task(background_scrape_and_process, db)
    return {"message": "AI Scraper & Intelligence Evaluation initialized in Distributed Worker Queue."}

@router.get("/feed")
async def get_news_feed(limit: int = 10, db: AsyncSession = Depends(get_db)):
    """Yields the globally synthesized and summarized news stream directly to the React application"""
    result = await db.execute(select(Article).order_by(Article.created_at.desc()).limit(limit))
    articles = result.scalars().all()
    return articles
