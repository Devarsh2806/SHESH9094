import logging
import asyncio
from datetime import datetime
from sqlalchemy.future import select
from app.core.database import async_session_maker
from app.models import Article, Source, Category
from app.services.ai_service import generate_unified_news_intelligence

logger = logging.getLogger("SHESH9094_SCRAPER")

# Professional Multi-source Scraper Registry
TARGET_SOURCES = [
    {"name": "The Hindu", "url": "https://www.thehindu.com", "reputation": 95},
    {"name": "Indian Express", "url": "https://indianexpress.com", "reputation": 90},
    {"name": "Press Information Bureau", "url": "https://pib.gov.in", "reputation": 100},
    {"name": "LiveMint", "url": "https://www.livemint.com", "reputation": 88}
]

import httpx
from app.core.config import settings
from datetime import datetime, timezone

async def trigger_background_scraping():
    """Real automated scraping trigger fetching from NewsAPI."""
    logger.info("Universal Scraper Triggered. Attempting NewsAPI synchronization...")
    
    if not settings.NEWSAPI_KEY:
        logger.error("NEWSAPI_KEY is missing. Scraping aborted.")
        raise ValueError("Cannot run scraper without NEWSAPI_KEY")
        
    async with async_session_maker() as db:
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(
                    "https://newsapi.org/v2/top-headlines",
                    params={"country": "in", "apiKey": settings.NEWSAPI_KEY, "pageSize": 5}
                )
                response.raise_for_status()
                data = response.json()
            except Exception as e:
                logger.error(f"NewsAPI Fetch Failed: {e}")
                raise

            articles_data = data.get("articles", [])
            
            for art_data in articles_data:
                title = art_data.get("title")
                content = art_data.get("description") or art_data.get("content") or title
                source_name = art_data.get("source", {}).get("name", "Unknown Source")
                url = art_data.get("url")
                
                if not title or not url or not content:
                    continue

                # Upsert Source
                result = await db.execute(select(Source).where(Source.name == source_name))
                source = result.scalars().first()
                if not source:
                    source = Source(
                        name=source_name,
                        url=url.split("/")[2] if "//" in url else url,
                        reputation_score=85
                    )
                    db.add(source)
                    await db.flush()
                
                # Check article exists
                result = await db.execute(select(Article).where(Article.source_url == url))
                if not result.scalars().first():
                    new_article = Article(
                        title=title[:255],
                        content_text=content,
                        source_url=url,
                        source_id=source.id,
                        published_at=datetime.now(timezone.utc)
                    )
                    db.add(new_article)
                    await db.flush()
                    
                    try:
                        # Trigger AI pipeline automatically
                        intelligence = await generate_unified_news_intelligence(content)
                        new_article.ai_summary = intelligence.get("ai_summary")
                        new_article.summary_school = intelligence.get("summary_school")
                        new_article.summary_expert = intelligence.get("summary_expert")
                        new_article.bias_score = intelligence.get("bias_score", 0)
                        new_article.credibility = intelligence.get("credibility", 0)
                    except Exception as ai_exc:
                        logger.warning(f"AI intelligence failed for article {new_article.id}: {ai_exc}")
                        # Leave AI fields blank if the intelligence node fails, but keep the article.
            
            await db.commit()
    logger.info("Scraping Cycle Complete. Intelligence Matrix synchronized with live internet.")
