import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy.future import select
from app.models.user import User
from app.core.security import get_password_hash
from app.core.database import DATABASE_URL, async_session_maker

async def reset_user():
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.email == "devmo@example.com"))
        user = result.scalars().first()
        
        hashed_pw = get_password_hash("password")
        
        if user:
            print(f"User found: {user.email}. Resetting password...")
            user.hashed_password = hashed_pw
            user.role_clearance = "ASPIRANT"
            user.is_premium = True # Give premium for the audit
        else:
            print("User not found. Creating devmo@example.com...")
            user = User(
                email="devmo@example.com",
                hashed_password=hashed_pw,
                full_name="Dev Mode User",
                role_clearance="ASPIRANT",
                is_premium=True
            )
            db.add(user)
        
        await db.commit()
        print("Success: devmo@example.com is ready with password 'password'")

if __name__ == "__main__":
    asyncio.run(reset_user())
