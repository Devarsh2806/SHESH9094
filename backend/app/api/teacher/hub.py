from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
import logging

logger = logging.getLogger("SHESH9094_Teacher")
router = APIRouter(prefix="/teacher", tags=["Teacher Intelligence Hub"])


# ── Static lesson templates — educational content, not synthetic data
# These are fixed pedagogical resources that will be served from DB in Phase 2.
LESSON_TEMPLATES = [
    {
        "id": 1, "title": "Current Affairs Discussion Template",
        "subject": "Social Studies / GS", "duration": "45 min",
        "grade": "Class 9-12", "topics": ["Recent Events", "Critical Thinking", "News Literacy"],
        "description": "A structured lesson plan for discussing recent news events with students, developing critical analysis skills."
    },
    {
        "id": 2, "title": "Media Literacy & Fake News Detection",
        "subject": "Language Arts / GS", "duration": "60 min",
        "grade": "Class 8-12", "topics": ["Source Credibility", "Fact-Checking", "Digital Literacy"],
        "description": "Teach students to evaluate news sources, identify bias, and distinguish credible reporting from misinformation."
    },
    {
        "id": 3, "title": "UPSC Current Affairs Weekly Review",
        "subject": "UPSC Preparation", "duration": "90 min",
        "grade": "Undergraduate+", "topics": ["GS1", "GS2", "GS3", "Environment", "Economy"],
        "description": "Weekly review session structure for coaching centers covering all UPSC GS papers with current affairs integration."
    },
    {
        "id": 4, "title": "Economics in Today's News",
        "subject": "Economics", "duration": "50 min",
        "grade": "Class 11-12", "topics": ["GDP", "Inflation", "Monetary Policy", "Trade"],
        "description": "Connect economic theory to real current events using live examples from financial news."
    },
]

QUIZ_TEMPLATES = [
    {"id": 1, "title": "Weekly Current Affairs Quiz", "questions": 10, "difficulty": "Medium", "category": "Current Affairs"},
    {"id": 2, "title": "UPSC Prelims MCQ Set", "questions": 25, "difficulty": "Hard", "category": "UPSC"},
    {"id": 3, "title": "Science & Technology News Quiz", "questions": 15, "difficulty": "Easy", "category": "Science"},
    {"id": 4, "title": "Geography Events Quiz", "questions": 12, "difficulty": "Medium", "category": "Geography"},
]

FREE_RESOURCES = [
    {"title": "NCERTs — All Classes All Subjects", "source": "ncert.nic.in", "url": "https://ncert.nic.in", "type": "Textbook", "free": True},
    {"title": "PRS Legislative Research Reports", "source": "prsindia.org", "url": "https://prsindia.org", "type": "Policy", "free": True},
    {"title": "Economic Survey 2024-25", "source": "mospi.gov.in", "url": "https://mospi.gov.in", "type": "Government", "free": True},
    {"title": "RBI Annual Report 2024", "source": "rbi.org.in", "url": "https://rbi.org.in", "type": "Finance", "free": True},
    {"title": "India Year Book 2025", "source": "publications.gov.in", "url": "https://publications.gov.in", "type": "Reference", "free": True},
]


@router.get("/lessons")
async def get_lesson_templates(current_user: User = Depends(get_current_user)):
    """Returns structured lesson plan templates for teachers."""
    return {"lessons": LESSON_TEMPLATES, "total": len(LESSON_TEMPLATES)}


@router.get("/quizzes")
async def get_quiz_templates(current_user: User = Depends(get_current_user)):
    """Returns quiz template bank for teachers."""
    return {"quizzes": QUIZ_TEMPLATES, "total": len(QUIZ_TEMPLATES)}


@router.get("/resources")
async def get_free_resources(current_user: User = Depends(get_current_user)):
    """Returns curated free educational resources from government portals."""
    return {"resources": FREE_RESOURCES, "total": len(FREE_RESOURCES)}


@router.get("/stats")
async def get_teacher_stats(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Returns teacher hub statistics from database."""
    from sqlalchemy import func
    from app.models.article import Article
    article_count = await db.execute(select(func.count(Article.id)))
    total = article_count.scalar() or 0
    return {
        "lesson_templates": len(LESSON_TEMPLATES),
        "quiz_bank_size": sum(q["questions"] for q in QUIZ_TEMPLATES),
        "free_resources": len(FREE_RESOURCES),
        "live_articles": total,
    }
