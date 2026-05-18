from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models import User, SyllabusTarget, PracticeQuestion
from app.schemas.exam_schema import SyllabusTarget as SyllabusSchema, PracticeQuestion as QuestionSchema

router = APIRouter(prefix="/exam/upsc", tags=["Exam Hub"])

@router.get("/syllabus", response_model=List[SyllabusSchema])
async def get_syllabus_map(db: AsyncSession = Depends(get_db)):
    """Academic Alignment: Returns the full UPSC syllabus mapping schema."""
    result = await db.execute(select(SyllabusTarget))
    return result.scalars().all()

@router.get("/practice/{subject}", response_model=List[QuestionSchema])
async def get_practice_questions(subject: str, db: AsyncSession = Depends(get_db)):
    """Academic Rigor: Returns subject-specific practice nodes filtered by exam name."""
    result = await db.execute(
        select(PracticeQuestion)
        .join(SyllabusTarget, PracticeQuestion.syllabus_id == SyllabusTarget.id)
        .where(SyllabusTarget.exam_name.ilike(f"%{subject}%"))
        .limit(10)
    )
    return result.scalars().all()
