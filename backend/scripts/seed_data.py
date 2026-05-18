import asyncio
import sys
import os
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy.future import select

# Add parent dir to path to import app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import Base, DATABASE_URL
from app.models.user import User, UserSettings, UserProfile
from app.models.article import Article, Category
from app.models.source import Source
from app.core.security import get_password_hash

engine = create_async_engine(DATABASE_URL, echo=True)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

CATEGORIES = [
    ("Polity & Governance", "Constitution, Executive, Judiciary, elections, and policy."),
    ("Economy", "Macroeconomics, finance, trade, and infrastructure."),
    ("Science & Technology", "Space, IT, biotech, and research."),
    ("Environment", "Climate change, conservation, and ecology."),
    ("International Relations", "Indian diaspora, bilateral relations, and global bodies."),
    ("History & Culture", "Art forms, literature, and historical timelines."),
    ("Social Issues", "Sociology, demography, and developmental issues."),
    ("Defence & Security", "Internal security, border management, and military affairs.")
]

SOURCES = [
    ("The Hindu", "https://thehindu.com", 92),
    ("Indian Express", "https://indianexpress.com", 88),
    ("Economic Times", "https://economictimes.com", 90),
    ("PIB India", "https://pib.gov.in", 98),
    ("NDTV", "https://ndtv.com", 85),
    ("Mint", "https://livemint.com", 89)
]

ARTICLES = [
    {
        "title": "Supreme Court Striks Down Electoral Bonds — 10 Key Takeaways",
        "summary": "In a historic judgment, the SC declared the scheme unconstitutional.",
        "text": "The 5-judge constitutional bench ruled that the anonymous funding scheme violated Article 19(1)(a). It directed SBI to share all details with the ECI.",
        "source": "The Hindu",
        "category": "Polity & Governance",
        "credibility": 95,
        "bias": -5
    },
    {
        "title": "India's Digital Rupee Transaction Count Hits 1 Million",
        "summary": "The CBDC pilot has achieved a major milestone in retail implementation.",
        "text": "The Reserve Bank of India confirmed that the electronic rupee transactions have crossed the million mark in a single day across various banks.",
        "source": "Economic Times",
        "category": "Economy",
        "credibility": 90,
        "bias": 2
    },
    {
        "title": "ISRO Gaganyaan: 4 Pilots Selected for First Manned Mission",
        "summary": "The test flight is scheduled for late 2024 with full mission in 2025.",
        "text": "The Indian Space Research Organisation has finalized the four astronauts for the historic Gaganyaan mission. They have completed initial training in Russia.",
        "source": "PIB India",
        "category": "Science & Technology",
        "credibility": 98,
        "bias": 0
    }
]

async def seed():
    async with AsyncSessionLocal() as session:
        print("Starting Intelligence Seeding...")
        
        # 1. Seed Categories
        category_map = {}
        for name, desc in CATEGORIES:
            res = await session.execute(select(Category).where(Category.name == name))
            cat = res.scalars().first()
            if not cat:
                cat = Category(name=name, description=desc)
                session.add(cat)
            category_map[name] = cat
        await session.flush()

        # 2. Seed Sources
        source_map = {}
        for name, url, score in SOURCES:
            res = await session.execute(select(Source).where(Source.name == name))
            src = res.scalars().first()
            if not src:
                src = Source(name=name, url=url, reputation_score=score)
                session.add(src)
            source_map[name] = src
        await session.flush()

        # 3. Seed Articles
        for a in ARTICLES:
            res = await session.execute(select(Article).where(Article.title == a["title"]))
            if not res.scalars().first():
                new_art = Article(
                    title=a["title"],
                    ai_summary=a["summary"],
                    content_text=a["text"],
                    source_id=source_map[a["source"]].id,
                    source_url=f"{source_map[a['source']].url}/{a['title'].replace(' ', '-')}",
                    bias_score=a["bias"],
                    credibility=a["credibility"],
                    published_at=datetime.utcnow()
                )
                new_art.categories.append(category_map[a["category"]])
                session.add(new_art)
        
        # 4. Seed Admin User
        admin_email = "admin@shesh9094.ai"
        res = await session.execute(select(User).where(User.email == admin_email))
        if not res.scalars().first():
            admin = User(
                email=admin_email,
                hashed_password=get_password_hash("admin123"),
                full_name="System Administrator",
                is_admin=True,
                is_premium=True,
                role_clearance="SCHOLAR"
            )
            session.add(admin)
            await session.flush()
            session.add(UserSettings(user_id=admin.id, theme_preset='diamond'))
            session.add(UserProfile(user_id=admin.id))

        await session.commit()
        print("Seeding complete. Intelligence Matrix active.")

if __name__ == "__main__":
    asyncio.run(seed())
