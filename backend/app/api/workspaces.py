from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from datetime import datetime, timezone

from app.core.database import get_db
from app.models import (
    User, WorkspaceCollection, Bookmark, 
    UserNote, Flashcard, Article
)
from .deps import get_current_user
from app.services.flashcard_engine import compute_sm2_schedule
from app.schemas.workspace_schema import UserNoteUpdate, UserNote as UserNoteSchema

router = APIRouter(prefix="/api/workspaces", tags=["Study Matrix"])

@router.get("/collections")
async def get_collections(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Workspace Folders: Returns all categorized research nodes for the user."""
    result = await db.execute(select(WorkspaceCollection).where(WorkspaceCollection.user_id == current_user.id))
    return result.scalars().all()

@router.post("/flashcards/answer/{flashcard_id}")
async def review_flashcard(
    flashcard_id: int, 
    performance: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Diamond Educational Core: Updates SM-2 Spaced Repetition metrics for a flashcard node."""
    result = await db.execute(select(Flashcard).where(Flashcard.id == flashcard_id, Flashcard.user_id == current_user.id))
    card = result.scalars().first()
    if not card:
        raise HTTPException(status_code=404, detail="Flashcard node not found.")
        
    sm2 = compute_sm2_schedule(performance, card.repetition, card.easiness_factor, card.interval)
    
    card.repetition = sm2["repetition"]
    card.easiness_factor = sm2["easiness_factor"]
    card.interval = sm2["interval"]
    # Advance next review by 'interval' days from now
    from datetime import timedelta
    card.next_review_at = datetime.now(timezone.utc) + timedelta(days=max(1, sm2["interval"]))
    
    await db.commit()
    return {"status": "success", "new_schedule": sm2}

@router.get("/flashcards/due")
async def get_due_flashcards(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Academic High-Efficiency: Returns all flashcards pending review based on SM-2 nodes."""
    result = await db.execute(
        select(Flashcard)
        .where(Flashcard.user_id == current_user.id)
        .where(Flashcard.next_review_at <= datetime.now(timezone.utc))
    )
    return result.scalars().all()

@router.post("/bookmarks/add")
async def add_bookmark(article_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Sovereign Bookmarking: Anchors a news node to the user's permanent registry."""
    # Check if already bookmarked
    check = await db.execute(select(Bookmark).where(Bookmark.user_id == current_user.id, Bookmark.article_id == article_id))
    if check.scalars().first():
        return {"status": "info", "message": "Node already anchored."}
        
    new_bm = Bookmark(user_id=current_user.id, article_id=article_id)
    db.add(new_bm)
    await db.commit()
    return {"status": "success", "message": "Intelligence node bookmarked."}

@router.get("/notes")
async def get_notes(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Workspace Intelligence: Retrieves all research notes authored by the user."""
    result = await db.execute(select(UserNote).where(UserNote.user_id == current_user.id))
    return result.scalars().all()

@router.patch("/notes/{note_id}")
async def update_note(
    note_id: int, 
    note_update: UserNoteUpdate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Real-time Sync: Atomically updates a research node's content or title."""
    result = await db.execute(select(UserNote).where(UserNote.id == note_id, UserNote.user_id == current_user.id))
    note = result.scalars().first()
    
    if not note:
        raise HTTPException(status_code=404, detail="Research node not found.")
        
    update_data = note_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(note, key, value)
    
    note.last_edited_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(note)
    return note
