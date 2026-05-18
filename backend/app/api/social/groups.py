from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models import User, StudyGroup
from app.schemas.social_schema import StudyGroup as GroupSchema, StudyGroupBase

router = APIRouter(prefix="/social/groups", tags=["Social Matrix"])

@router.get("/", response_model=List[GroupSchema])
async def list_groups(db: AsyncSession = Depends(get_db)):
    """Establish connection to all active intelligence clusters."""
    result = await db.execute(select(StudyGroup))
    return result.scalars().all()

@router.post("/", response_model=GroupSchema)
async def create_group(
    group_in: StudyGroupBase, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Initialize a new intelligence cluster."""
    new_group = StudyGroup(
        name=group_in.name,
        description=group_in.description
    )
    db.add(new_group)
    await db.commit()
    await db.refresh(new_group)
    return new_group

@router.post("/{group_id}/join")
async def join_group(
    group_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Synchronize identity with an intelligence cluster."""
    result = await db.execute(select(StudyGroup).where(StudyGroup.id == group_id))
    group = result.scalars().first()
    if not group:
        raise HTTPException(status_code=404, detail="Cluster not found.")
    
    # Logic to add user to group_members association table
    # ...
    return {"status": "synchronized", "cluster": group.name}
