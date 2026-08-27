from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models import User, Bookmark
from app.schemas.workspace_schema import (
    Bookmark as BookmarkSchema,
    BookmarkCreate,
)

router = APIRouter(
    prefix="/workspace/bookmarks",
    tags=["Workspace"],
)


@router.get("/", response_model=List[BookmarkSchema])
async def get_bookmarks(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Returns all bookmarks belonging to the authenticated user."""
    result = await db.execute(
        select(Bookmark)
        .where(Bookmark.user_id == current_user.id)
        .order_by(Bookmark.id.desc())
    )
    return result.scalars().all()


@router.post("/", response_model=BookmarkSchema)
async def add_bookmark(
    bookmark_in: BookmarkCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Creates a bookmark for the authenticated user."""

    # Prevent duplicate bookmarks for the same article.
    check = await db.execute(
        select(Bookmark).where(
            Bookmark.user_id == current_user.id,
            Bookmark.article_id == bookmark_in.article_id,
        )
    )

    existing_bookmark = check.scalars().first()

    if existing_bookmark:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Article already bookmarked.",
        )

    new_bookmark = Bookmark(
        user_id=current_user.id,
        article_id=bookmark_in.article_id,
        collection_id=bookmark_in.collection_id,
    )

    db.add(new_bookmark)

    try:
        await db.commit()
        await db.refresh(new_bookmark)
    except Exception:
        await db.rollback()
        raise

    return new_bookmark


@router.delete("/{bookmark_id}")
async def delete_bookmark(
    bookmark_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Deletes a bookmark belonging to the authenticated user.

    Users can only delete their own bookmarks.
    """

    result = await db.execute(
        select(Bookmark).where(
            Bookmark.id == bookmark_id,
            Bookmark.user_id == current_user.id,
        )
    )

    bookmark = result.scalars().first()

    if not bookmark:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bookmark not found.",
        )

    await db.delete(bookmark)

    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise

    return {
        "success": True,
        "message": "Bookmark deleted successfully.",
        "bookmark_id": bookmark_id,
    }
