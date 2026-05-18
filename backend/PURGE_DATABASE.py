import asyncio
import os
import sys
from sqlalchemy import text

# Ensure the backend directory is in sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import engine

async def reset_matrix():
    print("====================================================")
    print("SHESH9094: GHOST PROTOCOL - DATABASE PURGE")
    print("====================================================")
    
    async with engine.begin() as conn:
        try:
            # 1. Purge all core data tables
            print("[+] Purging articles and relationships...")
            await conn.execute(text("TRUNCATE articles, article_categories, user_interests, bookmarks, user_notes, flashcards RESTART IDENTITY CASCADE"))
            
            # 2. Reset user onboarding (for testing)
            print("[+] Resetting user role clearance for testing...")
            await conn.execute(text("UPDATE users SET role_clearance = 'ASPIRANT'"))
            
            print("\n✅ SUCCESS: Intelligence Matrix purged and ready for reconstruction.")
            
        except Exception as e:
            print(f"\n❌ ERROR during purge: {str(e)}")

if __name__ == "__main__":
    asyncio.run(reset_matrix())
