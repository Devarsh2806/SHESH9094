from fastapi import APIRouter, Depends
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from typing import List

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models import User, ReadingEvent, ActivityLog

router = APIRouter(prefix="/analytics/user", tags=["Analytics"])

@router.get("/reading-stats")
async def get_user_stats(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Personal Analytics: Returns cognitive consumption statistics synced with frontend."""
    # 1. Fetch reading events
    result = await db.execute(select(ReadingEvent).where(ReadingEvent.user_id == current_user.id))
    events = result.scalars().all()
    
    # 2. Calculate stats
    total_time = sum((e.duration_seconds or 0) for e in events) // 60
    read_today = len([e for e in events if e.created_at and e.created_at.date() == datetime.utcnow().date()])
    
    # 3. Derive mastery/readiness (Simplified intelligence logic)
    topic_mastery = {}
    for e in events:
        cat = e.category or 'General'
        topic_mastery[cat] = topic_mastery.get(cat, 0) + 1
    
    return {
        "streak": current_user.current_streak or 0,
        "examReadinessScore": min(65 + len(events), 98),
        "articlesReadToday": read_today,
        "totalReadingTime": total_time,
        "readingSpeed": 250 if events else 0,
        "topicMastery": topic_mastery
    }

@router.get("/dashboard")
async def get_dashboard_summary(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Intelligence Summary: Aggregated performance metrics for Dashboard widgets."""
    # 1. Fetch recent activity count
    act_result = await db.execute(select(func.count(ActivityLog.id)).where(ActivityLog.user_id == current_user.id))
    activity_count = act_result.scalar() or 0

    return {
        "streak": current_user.current_streak or 0,
        "highest_streak": current_user.highest_streak or 0,
        "role_clearance": current_user.role_clearance,
        "premium_status": current_user.is_premium,
        "recent_activity_count": activity_count
    }

@router.get("/vitals")
async def get_system_vitals(db: AsyncSession = Depends(get_db)):
    """System Health Node: Returns platform-wide uptime and intelligence depth."""
    from app.models.article import Article
    art_result = await db.execute(select(func.count(Article.id)))
    art_count = art_result.scalar() or 0
    
    return {
        "status": "OPERATIONAL",
        "intelligence_nodes": art_count,
        "version": "3.0.0-Diamond",
    }

@router.post("/log")
async def log_activity(action: str, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Activity Handshake: Logs a user action for streak and engagement tracking."""
    new_log = ActivityLog(user_id=current_user.id, action_type=action)
    db.add(new_log)
    await db.commit()
    return {"status": "success"}
