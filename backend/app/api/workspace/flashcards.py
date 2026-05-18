from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from datetime import datetime, timedelta
from typing import List

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models import User, Flashcard
from app.schemas.workspace_schema import Flashcard as FlashcardSchema, FlashcardCreate
from app.services.workspace.spaced_rep import compute_sm2_schedule

router = APIRouter(prefix="/workspace/flashcards", tags=["Workspace"])

@router.get("/due", response_model=List[FlashcardSchema])
async def get_due_flashcards(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Academic High-Efficiency: Returns all flashcards pending review."""
    result = await db.execute(
        select(Flashcard)
        .where(Flashcard.user_id == current_user.id)
        .where(Flashcard.next_review_at <= datetime.utcnow())
    )
    return result.scalars().all()

@router.post("/", response_model=FlashcardSchema)
async def create_flashcard(flashcard_in: FlashcardCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Intelligence Retention: Creates a new flashcard node."""
    new_card = Flashcard(
        user_id=current_user.id,
        article_id=flashcard_in.article_id,
        question=flashcard_in.question,
        answer=flashcard_in.answer
    )
    db.add(new_card)
    await db.commit()
    await db.refresh(new_card)
    return new_card

@router.post("/review/{flashcard_id}")
async def review_flashcard(
    flashcard_id: int, 
    performance: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Diamond Educational Core: Updates SM-2 metrics."""
    result = await db.execute(select(Flashcard).where(Flashcard.id == flashcard_id, Flashcard.user_id == current_user.id))
    card = result.scalars().first()
    if not card:
        raise HTTPException(status_code=404, detail="Flashcard node not found.")
        
    sm2 = compute_sm2_schedule(performance, card.repetition, card.easiness_factor, card.interval)
    
    card.repetition = sm2["repetition"]
    card.easiness_factor = sm2["easiness_factor"]
    card.interval = sm2["interval"]
    card.next_review_at = datetime.utcnow() + timedelta(days=card.interval)
    
    await db.commit()
    return {"status": "success", "new_schedule": sm2}
