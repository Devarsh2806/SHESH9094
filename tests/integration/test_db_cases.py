import pytest
import uuid
from sqlalchemy.future import select
from sqlalchemy import text

from app.models.user import User

@pytest.mark.asyncio
async def test_database_connection_probe(db_session):
    """DB Test: Verify the engine can execute raw SQL to Supabase."""
    result = await db_session.execute(text("SELECT 1"))
    assert result.scalar() == 1

@pytest.mark.asyncio
async def test_async_crud_operations(db_session):
    """DB Test: Verify async ORM insert and select operations."""
    test_email = f"db_crud_{uuid.uuid4().hex[:8]}@test-domain.shesh9094.ai"
    
    # 1. Create
    new_user = User(
        email=test_email,
        hashed_password="fakehash",
        full_name="DB Test User",
        is_active=True
    )
    db_session.add(new_user)
    await db_session.commit()
    await db_session.refresh(new_user)
    
    assert new_user.id is not None
    
    # 2. Read
    result = await db_session.execute(select(User).where(User.email == test_email))
    fetched_user = result.scalars().first()
    
    assert fetched_user is not None
    assert fetched_user.full_name == "DB Test User"

@pytest.mark.asyncio
async def test_database_constraint_edge_case(db_session):
    """DB Test: Edge case - Verify database enforces unique constraints (Email)."""
    test_email = f"db_conflict_{uuid.uuid4().hex[:8]}@test-domain.shesh9094.ai"
    
    user1 = User(email=test_email, hashed_password="pw1")
    db_session.add(user1)
    await db_session.commit()
    
    user2 = User(email=test_email, hashed_password="pw2")
    db_session.add(user2)
    
    from sqlalchemy.exc import IntegrityError
    
    with pytest.raises(IntegrityError):
        # This should fail due to unique constraint on email
        await db_session.commit()
        
    await db_session.rollback()
