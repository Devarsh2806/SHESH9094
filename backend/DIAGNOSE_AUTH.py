import asyncio
import os
import sys
from jose import jwt, JWTError
from sqlalchemy.future import select

# Add parent directory to sys.path to allow imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.config import settings
from app.core.security import create_access_token
from app.core.database import async_session_maker
from app.models.user import User

async def diagnose():
    print("====================================================")
    print("SHESH9094: NEURAL HANDSHAKE DIAGNOSTIC")
    print("====================================================")

    # 1. Inspect Settings
    print(f"\n[1] CONFIGURATION AUDIT:")
    print(f"  > PROJECT: {settings.PROJECT_NAME}")
    print(f"  > SECRET_KEY (Length): {len(settings.SECRET_KEY)} chars")
    # Masked key check for quotes
    is_quoted = settings.SECRET_KEY.startswith('"') or settings.SECRET_KEY.endswith('"')
    print(f"  > SECRET_KEY_QUOTED: {is_quoted}")
    print(f"  > ALGORITHM: {settings.ALGORITHM}")

    # 2. Token Issuance Mock
    print(f"\n[2] TOKEN ISSUANCE TEST:")
    test_email = "diagnostic@example.com"
    try:
        token = create_access_token(subject=test_email)
        print(f"  > Access Token Generated: SUCCESS")
        print(f"  > Token: {token[:20]}...{token[-20:]}")
    except Exception as e:
        print(f"  > Access Token Generated: FAILED ({str(e)})")
        return

    # 3. Token Verification Mock (Mirroring deps.py)
    print(f"\n[3] TOKEN DECODING TEST:")
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        decoded_email = payload.get("sub")
        print(f"  > Decode Handshake: SUCCESS")
        print(f"  > Decoded Identity: {decoded_email}")
        if decoded_email != test_email:
            print(f"  > ERROR: Identity Mismatch! Expected {test_email}, got {decoded_email}")
    except JWTError as e:
        print(f"  > Decode Handshake: FAILED ({str(e)})")

    # 4. Database Resolution Test
    print(f"\n[4] DATABASE RESOLUTION TEST:")
    async with async_session_maker() as db:
        try:
            result = await db.execute(select(User).where(User.email == test_email))
            user = result.scalars().first()
            if user:
                print(f"  > Node Discovery: SUCCESS")
                print(f"  > User Full Name: {user.full_name}")
                print(f"  > Role Clearance: {user.role_clearance}")
                print(f"  > Is Active: {user.is_active}")
            else:
                print(f"  > Node Discovery: FAILED (User not found in DB)")
                print(f"  > ACTION REQUIRED: Verify Alembic is at head, then register the user.")
                print(f"  > Run: PYTHONPATH=backend python -m alembic -c backend/alembic.ini current")
        except Exception as e:
            print(f"  > Node Discovery: CRITICAL ERROR ({str(e)})")

    print("\n====================================================")
    print("DIAGNOSTIC COMPLETE")
    print("====================================================")

if __name__ == "__main__":
    asyncio.run(diagnose())
