from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models import User, StudyGroup, Comment
from app.schemas.social_schema import StudyGroup as GroupSchema, StudyGroupBase, NewsCommentCreate

router = APIRouter(prefix="/social/comments", tags=["Social Matrix"])

@router.post("/", summary="Post Intelligence Commentary")
async def post_comment(
    comment_in: NewsCommentCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Post Commentary: Anchors a user's perspective to a news node."""
    new_comment = Comment(
        user_id=current_user.id,
        article_id=comment_in.article_id,
        content=comment_in.content
    )
    db.add(new_comment)
    await db.commit()
    await db.refresh(new_comment)
    return new_comment

@router.get("/{article_id}")
async def get_comments(article_id: int, db: AsyncSession = Depends(get_db)):
    """Get Commentary: Returns the collective intelligence debate for a node."""
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(Comment)
        .options(selectinload(Comment.user))
        .where(Comment.article_id == article_id)
        .order_by(Comment.created_at.desc())
    )
    return result.scalars().all()

# Group routes moved to groups.py
