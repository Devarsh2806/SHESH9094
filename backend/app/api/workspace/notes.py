from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models import User, UserNote
from app.schemas.workspace_schema import UserNote as NoteSchema, UserNoteCreate, UserNoteUpdate

router = APIRouter(prefix="/workspace/notes", tags=["Workspace"])

@router.get("/", response_model=List[NoteSchema])
async def get_notes(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Personal Knowledge Base: Returns all research notes."""
    result = await db.execute(select(UserNote).where(UserNote.user_id == current_user.id))
    return result.scalars().all()

@router.post("/", response_model=NoteSchema)
async def create_note(note_in: UserNoteCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Intelligence Synthesis: Creates a new research note node."""
    new_note = UserNote(
        user_id=current_user.id,
        article_id=note_in.article_id,
        title=note_in.title,
        content=note_in.content
    )
    db.add(new_note)
    await db.commit()
    await db.refresh(new_note)
    return new_note

@router.patch("/{note_id}", response_model=NoteSchema)
async def patch_note(note_id: int, note_in: UserNoteUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Intelligence Refinement: Partial update for a knowledge node."""
    result = await db.execute(select(UserNote).where(UserNote.id == note_id, UserNote.user_id == current_user.id))
    note = result.scalars().first()
    if not note:
        # Check if this might be a frontend-generated ID (timestamp > 1e12)
        # If so, and it doesn't exist, we might want to create it, but better to return 404
        # as the frontend should handle creation properly.
        raise HTTPException(status_code=404, detail="Note node not found in the matrix.")
        
    if note_in.title is not None:
        note.title = note_in.title
    if note_in.content is not None:
        note.content = note_in.content
    
    await db.commit()
    await db.refresh(note)
    return note

@router.put("/{note_id}", response_model=NoteSchema)
async def update_note(note_id: int, note_in: UserNoteCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Note Overwrite: Full update for an existing knowledge node."""
    result = await db.execute(select(UserNote).where(UserNote.id == note_id, UserNote.user_id == current_user.id))
    note = result.scalars().first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found.")
        
    note.title = note_in.title
    note.content = note_in.content
    
    await db.commit()
    await db.refresh(note)
    return note
