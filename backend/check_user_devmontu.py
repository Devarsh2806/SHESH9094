
import asyncio
from sqlalchemy import select
from app.core.database import async_session_maker
from app.models.user import User

async def check_user():
    async with async_session_maker() as session:
        result = await session.execute(select(User).where(User.email == "devmontu.43@gmail.com"))
        user = result.scalar_one_or_none()
        if user:
            print(f"User found: {user.email}, Role: {user.role_clearance}")
        else:
            print("User NOT found.")

if __name__ == "__main__":
    import os
    import sys
    # Add backend to sys.path
    sys.path.append(os.path.join(os.getcwd(), "backend"))
    asyncio.run(check_user())
