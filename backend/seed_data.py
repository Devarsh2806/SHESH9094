import asyncio
import os
import sys
from datetime import datetime, timedelta

# Ensure mapping
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import async_session_maker
from app.models.article import Article
from app.models.user import User
from app.core.security import get_password_hash

async def seed_intelligence():
    print("[*] Initiating Intelligence Seeding Protocol...")
    
    async with async_session_maker() as session:
        # 1. Create Founder Node
        founder_email = "admin@shesh9094.ai"
        from sqlalchemy import select
        result = await session.execute(select(User).where(User.email == founder_email))
        if not result.scalars().first():
            founder = User(
                email=founder_email,
                full_name="Diamond Founder",
                hashed_password=get_password_hash("diamond2026"),
                is_admin=True,
                is_premium=True,
                role_clearance="FOUNDER"
            )
            session.add(founder)
            print("[+] Founder Node Created.")
        
        # 2. Add Dummy Articles
        articles = [
            Article(
                title="Supreme Court Issues landmark Judgment on Digital Privacy",
                content="In a historic move, the SC has declared digital sovereignty as a fundamental pillar of Article 21...",
                source="The Hindu",
                category="Polity",
                publishedAt=datetime.now().isoformat(),
                url="https://example.com/sc-privacy",
                imageUrl="https://images.unsplash.com/photo-1589829545856-d10d557cf95f",
                summary="The SC expands Article 21 to include digital data protections.",
                smart_summary="Article 21 now encompasses algorithmic transparency and data footprint security.",
                ai_summary="Constitutional expansion of privacy rights in the digital age.",
                credibilityScore=98,
                biasScore=0.0,
                upscRelevance=3,
                readTime=5,
                tags="Polity,GS2,SC,Privacy"
            ),
            Article(
                title="ISRO Announces Gaganyaan-2 Mission Parameters",
                content="ISRO Chairman confirmed the secondary mission will focus on long-term orbital habitat testing...",
                source="PIB",
                category="Science & Tech",
                publishedAt=datetime.now().isoformat(),
                url="https://example.com/isro-gaganyaan",
                imageUrl="https://images.unsplash.com/photo-1517976487492-5750f3195933",
                summary="ISRO outlines the roadmap for the secondary stage of the manned lunar program.",
                smart_summary="Mission focus shifts from simple orbit to sustainable life-support systems in space.",
                ai_summary="India transitions from space exploration to orbital habitation.",
                credibilityScore=100,
                biasScore=0.1,
                upscRelevance=3,
                readTime=4,
                tags="Science,GS3,ISRO,Space"
            )
        ]
        
        for art in articles:
            # Simple deduplication check by title
            check = await session.execute(select(Article).where(Article.title == art.title))
            if not check.scalars().first():
                session.add(art)
                print(f"[+] Article Seeded: {art.title[:30]}...")

        await session.commit()
        print("[+] Intelligence Seeding Complete.")

if __name__ == "__main__":
    asyncio.run(seed_intelligence())
