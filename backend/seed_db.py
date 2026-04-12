import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from database.database import async_session_maker
from database.models import User, Category, Article, Comment, StudyGroup
from auth.security import get_password_hash

async def seed_database():
    async with async_session_maker() as session:
        print("Injecting Virtual Mock Data to emulate active network...")

        # 1. Mock Default Users
        user1 = User(email="aspirant1@example.com", full_name="UPSC Achiever", hashed_password=get_password_hash("password123"), is_premium=True, current_streak=12)
        user2 = User(email="reader1@example.com", full_name="Daily Brief Reader", hashed_password=get_password_hash("password123"))
        session.add_all([user1, user2])
        await session.commit()
        await session.refresh(user1)
        await session.refresh(user2)
        
        # 2. Mock Categories
        cat_tech = Category(name="Technology & AI")
        cat_polity = Category(name="Indian Polity & Governance")
        session.add_all([cat_tech, cat_polity])
        await session.commit()
        await session.refresh(cat_tech)
        
        # 3. Mock Articles
        article1 = Article(
            source_url="https://example.com/ai-global-news",
            title="Generative AI reshapes modern legislative tracking",
            content_text="Generative AI models are now passively observing the formulation of parliamentary bills, extracting discrepancies...",
            ai_summary="AI is being utilized to track and highlight discrepancies in new government bills natively without bias.",
            bias_score=2 # Near neutral
        )
        article1.categories.append(cat_tech)
        article1.categories.append(cat_polity)
        session.add(article1)
        await session.commit()
        await session.refresh(article1)
        
        # 4. Mock Comments & Social Fabric
        comment1 = Comment(user_id=user1.id, article_id=article1.id, content="This is an extremely relevant topic for GS Paper 2 (Governance). Has anyone created flashcards for this?", upvotes=5)
        session.add(comment1)

        # 5. Study Groups
        group1 = StudyGroup(name="Elite UPSC Mains 2026 Batch", description="Strictly for serious candidates to debate policy implications of daily news.", created_by=user1.id)
        group1.members.append(user1)
        group1.members.append(user2)
        session.add(group1)

        await session.commit()

        print("Database seeding completed perfectly! Mock users, communities, and highly-contextual articles injected.")

if __name__ == "__main__":
    asyncio.run(seed_database())
