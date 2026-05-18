import asyncio
import os
import sys
from sqlalchemy import text, select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession

# Ensure we can import from app
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import engine, async_session_maker
from app.models.user import User

async def promote_user(email: str):
    """Diamond Sentinel: Promoting a citizen node to Administrative status."""
    async with async_session_maker() as session:
        # Search for the user
        result = await session.execute(select(User).where(User.email == email))
        user = result.scalars().first()
        
        if not user:
            print(f"[-] Sentinel Alert: Node with email '{email}' not found in the matrix.")
            return

        print(f"[+] Found Node: {user.full_name} ({user.email})")
        print(f"[+] Current Status: Admin={user.is_admin}, Role={user.role_clearance}")
        
        # Elevate privileges
        user.is_admin = True
        user.role_clearance = 'ADMIN' # Optional: Elevate classification level too
        
        await session.commit()
        print(f"[+] SUCCESS: Node '{email}' has been elevated to Administrative Status.")
        print("[!] Restart the app and log in again to activate Sovereign clearance.")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python PROMOTE_TO_ADMIN.py <user_email>")
        target_email = input("Enter the email of the user to promote: ")
    else:
        target_email = sys.argv[1]
    
    asyncio.run(promote_user(target_email))
