import asyncio
import sqlalchemy
from app.core.database import engine

async def check():
    async with engine.connect() as conn:
        result = await conn.execute(sqlalchemy.text(
            "SELECT column_name FROM information_schema.columns "
            "WHERE table_name='users' AND column_name='is_super_admin'"
        ))
        row = result.fetchone()
        print("COLUMN EXISTS:", row is not None)
        
        # Also promote the super admin if they exist
        result2 = await conn.execute(sqlalchemy.text(
            "UPDATE users SET is_admin=true, is_super_admin=true, is_active=true "
            "WHERE email='devmontu.43@gmail.com' RETURNING id, email"
        ))
        row2 = result2.fetchone()
        if row2:
            print(f"SUPER ADMIN PROMOTED: {row2[1]} (id={row2[0]})")
        else:
            print("Super admin not found in DB yet (will be set on first login/register)")
        await conn.commit()

asyncio.run(check())
