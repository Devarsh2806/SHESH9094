
import asyncio
from sqlalchemy.future import select
from app.core.database import async_session_maker
from app.models.user import User

async def promote_user(email: str):
    async with async_session_maker() as session:
        result = await session.execute(select(User).where(User.email == email))
        user = result.scalars().first()
        if user:
            user.is_admin = True
            user.role_clearance = 'ADMIN'
            await session.commit()
            print(f"User {email} promoted to ADMIN.")
        else:
            print(f"User {email} not found.")

if __name__ == "__main__":
    asyncio.run(promote_user("devmontu.43@gmail.com"))
