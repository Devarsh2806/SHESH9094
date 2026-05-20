from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone

from app.core.database import get_db
from app.api.deps import get_current_user, get_optional_user
from app.models import User, ActivityLog
from app.models.article import Article, Category
from app.schemas.article_schema import Article as ArticleSchema
from app.services.ai_service import generate_unified_news_intelligence
from app.services.syllabus_service import map_article_to_upsc_gs
from app.services.live_news_service import (
    fetch_live_news,
    get_today_in_history,
    get_article_of_the_day,
    get_quote_of_the_day
)
from app.services.ai.translator import translate_text

router = APIRouter(prefix="/news", tags=["Intelligence Feed"])


@router.get("/feed", response_model=Dict[str, List[ArticleSchema]], summary="Diamond Intelligence Feed")
async def get_intelligence_feed(
    category: Optional[str] = None,
    limit: int = 20,
    offset: int = 0,
    db: AsyncSession = Depends(get_db)
):
    """Diamond Feed: Serves AI-enriched real-world news articles from DB."""
    query = select(Article).options(
        selectinload(Article.categories),
        selectinload(Article.source)
    )
    if category:
        query = query.join(Article.categories).where(Category.name == category)
    query = query.order_by(Article.published_at.desc()).limit(limit).offset(offset)
    result = await db.execute(query)
    articles = result.scalars().all()
    return {"articles": articles}


@router.get("/live", summary="Live RSS Intelligence Feed")
async def get_live_news(
    country: Optional[str] = Query(None, description="ISO-2 country code e.g. IN, US, GB"),
    category: Optional[str] = Query(None, description="Category filter: national, world, economy, science, environment, polity, sports, market"),
    limit: int = Query(30, le=60),
    lang: Optional[str] = Query(None, description="Target language for translation"),
):
    """
    Live Feed: Fetches real-time news from RSS across the world.
    Country-aware — returns news specific to the selected country.
    No API key required — uses free RSS feeds.
    """
    try:
        categories = [category] if category else None
        articles = await fetch_live_news(
            categories=categories,
            limit=limit,
            country_code=country or "IN"
        )
        
        # Multi-language Handshake
        if lang and lang.lower() not in ["en", "english"]:
            import asyncio
            async def translate_article(a):
                try:
                    title_t = await translate_text(a['title'], lang)
                    sum_t = await translate_text(a['summary'], lang)
                    a['title'] = title_t['translated_text']
                    a['summary'] = sum_t['translated_text']
                except:
                    pass
                return a
            
            # Translate top 10 articles concurrently for speed
            articles_to_translate = articles[:10]
            rest = articles[10:]
            translated = await asyncio.gather(*[translate_article(a) for a in articles_to_translate])
            articles = translated + rest

        return {
            "articles": articles,
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "country": country or "IN",
            "total": len(articles)
        }
    except Exception as e:
        # Graceful fallback — return empty but don't crash
        return {"articles": [], "fetched_at": datetime.now(timezone.utc).isoformat(), "error": str(e)}


@router.get("/today-special", summary="Today's Special — Date-Aware Intelligence")
async def get_today_special():
    """
    Returns today's curated intelligence briefing:
    - Historical events for today's exact date
    - Rotating Constitution/Law article of the day
    - Motivational/educational quote of the day
    All data is calculated from the live server date — never static.
    """
    return {
        "history": get_today_in_history(),
        "article_of_the_day": get_article_of_the_day(),
        "quote": get_quote_of_the_day(),
    }


@router.get("/breaking", summary="Breaking News — Latest 8 Articles")
async def get_breaking_news(
    country: Optional[str] = Query(None),
    limit: int = Query(8, le=20),
):
    """Returns the freshest news articles sorted by publication time."""
    try:
        articles = await fetch_live_news(limit=limit, country_code=country or "IN")
        # Return only the most recent + return headline strings for the ticker
        headlines = [
            f"🔴 {a['title']}" for a in articles[:limit] if a.get("title")
        ]
        return {
            "articles": articles[:limit],
            "headlines": headlines,
            "fetched_at": datetime.now(timezone.utc).isoformat(),
        }
    except Exception:
        return {"articles": [], "headlines": [], "fetched_at": datetime.now(timezone.utc).isoformat()}


@router.get("/article/{article_id}", response_model=ArticleSchema, summary="Deep Node Inspection")
async def get_article_detail(article_id: int, db: AsyncSession = Depends(get_db)):
    """Deep Node Inspection: Returns the full analytical spectrum."""
    result = await db.execute(
        select(Article)
        .options(selectinload(Article.categories), selectinload(Article.source))
        .where(Article.id == article_id)
    )
    article = result.scalars().first()
    if not article:
        raise HTTPException(status_code=404, detail="Intelligence node not found.")
    return article


@router.get("/search", response_model=Dict[str, List[ArticleSchema]], summary="Semantic Intelligence Search")
async def search_intelligence(
    q: str = Query(...),
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    """Advanced Search: Find relevant articles in the matrix."""
    search_query = f"%{q}%"
    result = await db.execute(
        select(Article)
        .options(selectinload(Article.categories), selectinload(Article.source))
        .where(
            (Article.title.ilike(search_query)) |
            (Article.content_text.ilike(search_query))
        )
        .limit(20)
    )
    articles = result.scalars().all()

    if current_user is not None:
        safe_q = q.replace("|", "/")[:25]
        action = f"SEARCH:{safe_q}|{len(articles)}"[:50]
        db.add(ActivityLog(user_id=current_user.id, action_type=action))
        await db.commit()

    return {"articles": articles}


@router.post("/process/{article_id}", summary="Manual Intelligence Trigger")
async def process_article_ai(
    article_id: int,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user),  # Auth required — prevents anonymous AI cost exploitation
):
    """Manual Intelligence Trigger: Forces AI re-analysis and syllabus re-mapping."""
    result = await db.execute(select(Article).options(selectinload(Article.categories)).where(Article.id == article_id))
    article = result.scalars().first()
    if not article:
        raise HTTPException(status_code=404, detail="Node unavailable.")

    intel = await generate_unified_news_intelligence(article.content_text)
    article.ai_summary = intel.get("ai_summary")
    article.summary_school = intel.get("summary_school")
    article.summary_expert = intel.get("summary_expert")
    article.bias_score = intel.get("bias_score", 0)
    article.credibility = intel.get("credibility", 0)
    # Note: upsc_gs_paper and relevance_score are not columns on Article — store in intel response only
    await db.commit()
    return {"status": "success", "intel": intel}
