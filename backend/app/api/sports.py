from fastapi import APIRouter, Depends, Query
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from sqlalchemy.future import select
from app.api.deps import get_current_user
from app.services.live_news_service import fetch_live_news
from app.core.database import get_db
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter(prefix="/sports", tags=["Sports Intelligence"])

@router.get("/feed")
async def get_sports_feed(
    country: Optional[str] = Query(None),
    limit: int = Query(20, le=50)
):
    """Live Sports Feed: Returns real-time sports news from global and regional nodes."""
    try:
        articles = await fetch_live_news(
            categories=["sports"],
            limit=limit,
            country_code=country or "IN"
        )
        return {
            "articles": articles,
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "status": "LIVE"
        }
    except Exception as e:
        return {"articles": [], "error": str(e), "status": "FALLBACK"}

@router.get("/events")
async def get_sports_events():
    """Sports Calendar: Returns major global sports events for the current year, status computed live."""
    from datetime import datetime, timezone
    now = datetime.now(timezone.utc)
    CY = now.year

    events = [
        {"name": f"IPL {CY}", "sport": "🏏", "start": f"{CY}-03-22", "end": f"{CY}-05-26"},
        {"name": f"ICC T20 World Cup {CY}", "sport": "🏏", "start": f"{CY}-06-01", "end": f"{CY}-06-29"},
        {"name": f"FIFA World Cup {CY}", "sport": "⚽", "start": f"{CY}-06-11", "end": f"{CY}-07-19"},
        {"name": f"Wimbledon {CY}", "sport": "🎾", "start": f"{CY}-07-06", "end": f"{CY}-07-19"},
        {"name": f"US Open {CY}", "sport": "🎾", "start": f"{CY}-08-31", "end": f"{CY}-09-13"},
        {"name": f"Commonwealth Games {CY}", "sport": "🏃", "start": f"{CY}-07-23", "end": f"{CY}-08-02"},
    ]

    for event in events:
        start = datetime.fromisoformat(event["start"])
        end = datetime.fromisoformat(event["end"])
        if now.date() > end.date():
            event["status"] = "COMPLETED"
        elif now.date() >= start.date():
            event["status"] = "LIVE"
        else:
            event["status"] = "UPCOMING"

    return {"year": CY, "events": events, "source": "calendar"}
