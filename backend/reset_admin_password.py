import asyncio

from sqlalchemy import select

from app.core.database import async_session_maker
from app.models.user import User
from app.core.security import get_password_hash


async def reset_password():
    async with async_session_maker() as db:

        email = "devmontu.43@gmail.com"
        new_password = "Admin@12345"

        result = await db.execute(
            select(User).where(
                User.email == email
            )
        )

        user = result.scalar_one_or_none()

        if not user:
            print("User not found")
            return

        user.hashed_password = get_password_hash(
            new_password
        )

        await db.commit()

        print("SUCCESS")
        print("EMAIL:", email)
        print("PASSWORD:", new_password)


asyncio.run(
    reset_password()
)