import logging
import asyncio
from typing import List, Dict, Any
from datetime import datetime
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger("SHESH9094_SENTINEL")
from app.api.news.crud import create_article
from app.core.database import async_session_maker
from app.services.ai_service import generate_unified_news_intelligence
from app.services.news.universal_news import universal_news_service
from app.models import Article, Category, Source

class NewsAggregator:
    """
    Sovereign News Aggregator: Orchestrates multi-source scraping and normalization.
    Ensures a steady stream of intelligence artifacts using the Global Universal Node.
    """
    def __init__(self):
        self.scraper = universal_news_service
        self.categories = ["general", "business", "technology", "science", "health", "sports"]

    async def pulse_check(self, db: AsyncSession):
        """
        Executes a global synchronization of intelligence nodes.
        """
        logger.info("Aggregator Pulse: Initiating live intelligence ingestion.")
        
        for category in self.categories:
            try:
                # Fetch live artifacts from the Universal Node
                logger.info(f"Node Sync: Ingesting high-depth intelligence for category: {category}")
                articles_data = await self.scraper.fetch_global_intelligence(category=category)
                
                for art_item in articles_data:
                    # 1. Ensure Source exists
                    source_name = art_item.get("source_name", "Open Web")
                    res_source = await db.execute(select(Source).where(Source.name == source_name))
                    source = res_source.scalars().first()
                    if not source:
                        source = Source(name=source_name, url=art_item.get("source_url", "#"))
                        db.add(source)
                        await db.flush()
                    
                    # 2. Check for duplicate article
                    res_art = await db.execute(select(Article).where(Article.title == art_item["title"]))
                    if res_art.scalars().first():
                        continue
                        
                    # 3. Create Article
                    new_article = Article(
                        title=art_item["title"],
                        content_text=art_item["content_text"],
                        source_url=art_item.get("source_url"),
                        source_id=source.id,
                        published_at=datetime.strptime(art_item["published_at"][:19], '%Y-%m-%dT%H:%M:%S'),
                        image_url=art_item.get("image_url")
                    )
                    db.add(new_article)
                    await db.flush()
                    
                    # 4. Map to Category
                    res_cat = await db.execute(select(Category).where(Category.name == category.capitalize()))
                    cat = res_cat.scalars().first()
                    if not cat:
                        cat = Category(name=category.capitalize())
                        db.add(cat)
                        await db.flush()
                    
                    new_article.categories.append(cat)
                    
                    # 5. Semantic Enrichment
                    intel = await generate_unified_news_intelligence(new_article.content_text)
                    new_article.ai_summary = intel.get("ai_summary")
                    new_article.summary_school = intel.get("summary_school")
                    new_article.summary_expert = intel.get("summary_expert")
                    new_article.bias_score = intel.get("bias_score", 0)
                    new_article.credibility = intel.get("credibility", 90)
                    
                await db.commit()
                logger.info(f"Sync Success: Category {category} synchronized.")
                
            except Exception as e:
                logger.error(f"Node Fault: Synchronization failed for {category} - {str(e)}")
                await db.rollback()

news_aggregator = NewsAggregator()
