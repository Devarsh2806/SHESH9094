
import asyncio
from sqlalchemy.future import select
from sqlalchemy import delete
from app.core.database import async_session_maker
from app.models import Article, User, UserProfile, UserSettings, UserNote, Flashcard, Source, Category, article_categories, user_interests

async def purge_synthetic_data():
    """
    Sovereign Purge: Removes all synthetic intelligence and dummy nodes
    to prepare the matrix for live production ingestion.
    EXCLUDES: The master admin account 'devmontu.43@gmail.com'.
    """
    async with async_session_maker() as session:
        # 1. Clear Many-to-Many Associations
        print("Purging Association Nodes...")
        await session.execute(delete(article_categories))
        await session.execute(delete(user_interests))

        # 2. Clear Articles and Sources
        print("Purging Articles and Sources...")
        await session.execute(delete(Article))
        # Clear bookmarks since they reference articles
        from app.models import Bookmark
        await session.execute(delete(Bookmark))
        await session.execute(delete(Source))
        
        # 3. Clear Workspace Nodes (UserNotes & Flashcards)
        print("Purging Workspace Nodes...")
        await session.execute(delete(UserNote))
        await session.execute(delete(Flashcard))
        
        # 3. Clear Synthetic Users (Except Master Node)
        print("Purging Synthetic Users (Safety Enabled)...")
        result = await session.execute(select(User.id).where(User.email == 'devmontu.43@gmail.com'))
        master_id = result.scalar()
        
        if master_id:
            await session.execute(delete(UserProfile).where(UserProfile.user_id != master_id))
            await session.execute(delete(UserSettings).where(UserSettings.user_id != master_id))
            await session.execute(delete(User).where(User.id != master_id))
        else:
            print("WARNING: Master Node not found. Purge aborted for user safety.")
            return

        await session.commit()
        print("Sovereign Purge Successful. Matrix Sanity Restored.")

if __name__ == "__main__":
    asyncio.run(purge_synthetic_data())
