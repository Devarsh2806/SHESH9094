from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.models import Bookmark, Article, User
from .deps import get_current_user

router = APIRouter(prefix="/api/bookmarks", tags=["Intelligence Registry"])

@router.get("/")
async def get_bookmarks(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Registry Retrieval: Returns all intelligence nodes anchored by the user."""
    result = await db.execute(select(Bookmark).where(Bookmark.user_id == current_user.id))
    return result.scalars().all()

@router.delete("/{bookmark_id}")
async def remove_bookmark(bookmark_id: int, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Node Decoupling: Removes a news node from the user's permanent registry."""
    result = await db.execute(select(Bookmark).where(Bookmark.id == bookmark_id, Bookmark.user_id == current_user.id))
    bm = result.scalars().first()
    if not bm:
        raise HTTPException(status_code=404, detail="Anchor node not found.")
    await db.delete(bm)
    await db.commit()
    return {"status": "success", "message": "Node decoupled."}
