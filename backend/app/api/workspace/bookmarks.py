from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models import User, Bookmark, WorkspaceCollection
from app.schemas.workspace_schema import Bookmark as BookmarkSchema, BookmarkCreate

router = APIRouter(prefix="/workspace/bookmarks", tags=["Workspace"])

@router.get("/", response_model=List[BookmarkSchema])
async def get_bookmarks(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Sovereign Bookmarking: Returns all anchored news nodes."""
    result = await db.execute(select(Bookmark).where(Bookmark.user_id == current_user.id))
    return result.scalars().all()

@router.post("/", response_model=BookmarkSchema)
async def add_bookmark(bookmark_in: BookmarkCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Sovereign Bookmarking: Anchors a news node."""
    check = await db.execute(
        select(Bookmark).where(
            Bookmark.user_id == current_user.id, 
            Bookmark.article_id == bookmark_in.article_id
        )
    )
    if check.scalars().first():
        raise HTTPException(status_code=400, detail="Article already bookmarked.")
        
    new_bm = Bookmark(
        user_id=current_user.id, 
        article_id=bookmark_in.article_id,
        collection_id=bookmark_in.collection_id
    )
    db.add(new_bm)
    await db.commit()
    await db.refresh(new_bm)
    return new_bm
