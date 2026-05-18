import asyncio
import sys
import argparse
from sqlalchemy.future import select
import os
import sys

# Ensure the backend directory is in sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import async_session_maker
from app.models import User

async def elevate_user(email: str):
    print(f"[*] Attempting to elevate user: {email}")
    async with async_session_maker() as session:
        result = await session.execute(select(User).where(User.email == email))
        user = result.scalars().first()
        
        if not user:
            print(f"[!] Error: User with email '{email}' not found.")
            return

        user.is_admin = True
        await session.commit()
        print(f"[+] Success: {email} is now an Admin (Founder). Reload the app to see the dashboard.")

async def system_check():
    print("--- SHESH9094 SYSTEM CHECK ---")
    
    # Check Database
    try:
        async with async_session_maker() as session:
            await session.execute(select(User).limit(1))
            print("[Y] Database: Connection Stable")
    except Exception as e:
        print(f"[X] Database: FAILED ({e})")
        if "no such column: users.is_admin" in str(e).lower():
            print("[!] Detected missing 'is_admin' column. Use 'admin_cli.py migrate' to fix.")

    # Check Environment
    if os.path.exists(".env"):
        print("[Y] Environment: .env found")
    else:
        print("[!] Environment: .env MISSING (Using defaults)")

    # Check Static Folder (for bundling)
    if os.path.exists("static"):
        print("[Y] Bundling: Static folder found")
    else:
        print("[ ] Bundling: Static folder not yet initialized")
    
    print("--- CHECK COMPLETE ---")

async def migrate_db():
    print("[*] Attempting to patch database schema...")
    from sqlalchemy import text
    async with async_session_maker() as session:
        # Patch USER table
        user_columns = [
            ("is_admin", "BOOLEAN DEFAULT 0"),
            ("is_premium", "BOOLEAN DEFAULT 0"),
            ("subscription_id", "VARCHAR(100)"),
            ("current_streak", "INTEGER DEFAULT 0"),
            ("highest_streak", "INTEGER DEFAULT 0")
        ]
        
        for col_name, col_type in user_columns:
            try:
                await session.execute(text(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}"))
                await session.commit()
                print(f"[+] Users: '{col_name}' column added.")
            except Exception as e:
                if "duplicate column name" in str(e).lower() or "already exists" in str(e).lower():
                    pass
                else:
                    print(f"[!] Users: Failed to add '{col_name}': {e}")

        # Patch ARTICLE table for Diamond AI
        article_columns = [
            ("summary_school", "TEXT"),
            ("summary_expert", "TEXT"),
            ("hindi_translation", "TEXT"),
            ("credibility", "INTEGER DEFAULT 0"),
            ("is_fake_news", "BOOLEAN DEFAULT 0")
        ]
        
        for col_name, col_type in article_columns:
            try:
                await session.execute(text(f"ALTER TABLE articles ADD COLUMN {col_name} {col_type}"))
                await session.commit()
                print(f"[+] Articles: '{col_name}' column added.")
            except Exception as e:
                if "duplicate column name" in str(e).lower() or "already exists" in str(e).lower():
                    pass
                else:
                    print(f"[!] Articles: Failed to add '{col_name}': {e}")

    print("[*] Migration process finished.")

async def show_stats():
    async with async_session_maker() as session:
        from sqlalchemy import func
        user_count = await session.execute(select(func.count(User.id)))
        admin_count = await session.execute(select(func.count(User.id)).where(User.is_admin == True))
        
        print(f"--- SHESH9094 PROJECT STATS ---")
        print(f"Total Users: {user_count.scalar()}")
        print(f"Admin Users: {admin_count.scalar()}")
        print(f"-------------------------------")

async def broadcast_msg(message: str, title: str):
    import httpx
    print(f"[*] Dispatching Diamond Broadcast: {title}...")
    admin_key = os.getenv("DIAMOND_ADMIN_KEY", "diamond_secret_2026")
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "http://localhost:8000/api/admin/broadcast",
                json={"message": message, "title": title},
                headers={"X-Admin-Key": admin_key}
            )
            if response.status_code == 200:
                print("[+] GLOBAL BROADCAST SUCCESSFUL: All students notified.")
            else:
                print(f"[X] Broadcast failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"[X] Connection Error: Is the backend running? ({e})")

async def create_snapshot():
    import shutil
    from datetime import datetime
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_name = f"shesh9094_snapshot_{timestamp}.db"
    print(f"[*] Creating Diamond Snapshot: {backup_name}...")
    try:
        shutil.copy2("shesh9094_dev.db", backup_name)
        print(f"[+] Snapshot saved successfully.")
    except Exception as e:
        print(f"[X] Snapshot failed: {e}")

def main():
    parser = argparse.ArgumentParser(description="SHESH9094 Admin CLI - Project Management Suite")
    subparsers = parser.add_subparsers(dest="command", help="Available commands")

    # Elevate User
    elevate_parser = subparsers.add_parser("elevate", help="Grant admin rights to a user")
    elevate_parser.add_argument("--email", required=True, help="User email address")

    # System Check
    subparsers.add_parser("check", help="Verify system health and database integrity")

    # Stats
    subparsers.add_parser("stats", help="Show project statistics")

    # Migrate
    subparsers.add_parser("migrate", help="Patch database schema (e.g. add is_admin column)")

    # Broadcast
    broadcast_parser = subparsers.add_parser("broadcast", help="Send a real-time message to all students")
    broadcast_parser.add_argument("--message", required=True, help="Notification content")
    broadcast_parser.add_argument("--title", default="SYSTEM ALERT", help="Notification title")

    # Snapshot
    subparsers.add_parser("snapshot", help="Create a timestamped database backup")

    args = parser.parse_args()

    if args.command == "elevate":
        asyncio.run(elevate_user(args.email))
    elif args.command == "check":
        asyncio.run(system_check())
    elif args.command == "stats":
        asyncio.run(show_stats())
    elif args.command == "migrate":
        asyncio.run(migrate_db())
    elif args.command == "broadcast":
        asyncio.run(broadcast_msg(args.message, args.title))
    elif args.command == "snapshot":
        asyncio.run(create_snapshot())
    else:
        parser.print_help()

if __name__ == "__main__":
    main()
