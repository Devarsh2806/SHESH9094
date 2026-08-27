"""
SHESH9094 — Master Intelligence Data Seeder

DATA ONLY.

Database schema is managed exclusively by Alembic.
This script never creates, alters, drops, or migrates tables.

Run from project root:

    PYTHONPATH=backend python backend/seed_master_intelligence.py
"""

import asyncio

from sqlalchemy import select

from app.core.database import async_session_maker
from app.models import Category, Source


# ============================================================
# MASTER INTELLIGENCE CATEGORIES
# ============================================================

CATEGORIES = [
    "Polity & Governance",
    "Macroeconomy",
    "Microeconomy",
    "International Relations",
    "Science & Technology",
    "Environment & Ecology",
    "Ethics (GS4)",
    "Defence & Security",
    "Indian History",
    "World History",
    "Art & Culture",
    "Social Issues",
    "Geography",
    "Disaster Management",
    "Agriculture",
    "Public Health",
    "Space Exploration",
    "Artificial Intelligence",
    "Cybersecurity",
    "Blockchain & Web3",
    "Judiciary & Law",
    "Parliament & Legislation",
    "State Politics",
    "Elections",
    "Startups & VCs",
    "Corporate Finance",
    "Banking & RBI",
    "Global Markets",
    "Energy & Renewables",
    "Climate Change",
    "Wildlife & Conservation",
    "Defense Procurement",
    "Diplomacy",
    "Geopolitics",
    "United Nations",
    "World Trade",
    "Education & Policy",
    "Human Rights",
    "Sports",
    "Olympics",
    "Cricket",
    "Aviation",
    "Automotive",
    "Entertainment",
    "Film & Media",
    "Literature",
    "Awards & Honours",
    "Biotechnology",
    "Genomics",
    "Quantum Computing",
    "Semiconductors",
    "Robotics",
    "Space Missions (ISRO/NASA)",
    "Oceanography",
    "Meteorology",
    "Demographics",
    "Poverty & Hunger",
    "Women Empowerment",
    "Child Welfare",
    "Urban Development",
    "Rural Development",
    "Infrastructure",
    "Railways",
    "Highways & Logistics",
    "Maritime Trade",
    "Nuclear Energy",
    "Space Tech",
]


# ============================================================
# MASTER NEWS SOURCES
#
# IMPORTANT:
# The Source ORM currently contains only:
#
#   name
#   url
#   reputation_score
#
# Do not add fields that are not present in the ORM.
# ============================================================

SOURCES = [
    ("The Hindu", "thehindu.com", 95),
    ("Indian Express", "indianexpress.com", 92),
    ("Times of India", "timesofindia.indiatimes.com", 80),
    ("Hindustan Times", "hindustantimes.com", 85),
    ("LiveMint", "livemint.com", 90),
    ("Business Standard", "business-standard.com", 93),
    ("The Economic Times", "economictimes.indiatimes.com", 85),
    ("Press Information Bureau", "pib.gov.in", 99),
    ("PRS Legislative Research", "prsindia.org", 98),
    ("Frontline", "frontline.thehindu.com", 88),
    ("BBC News", "bbc.com/news", 92),
    ("Reuters", "reuters.com", 97),
    ("Associated Press", "apnews.com", 97),
    ("Al Jazeera", "aljazeera.com", 85),
    ("The New York Times", "nytimes.com", 88),
    ("The Wall Street Journal", "wsj.com", 90),
    ("The Economist", "economist.com", 94),
    ("Financial Times", "ft.com", 95),
    ("Bloomberg", "bloomberg.com", 93),
    ("Washington Post", "washingtonpost.com", 86),
    ("The Guardian", "theguardian.com", 85),
    ("South China Morning Post", "scmp.com", 82),
    ("Nikkei Asia", "asia.nikkei.com", 89),
    ("The Print", "theprint.in", 81),
    ("The Wire", "thewire.in", 78),
    ("Swarajya", "swarajyamag.com", 77),
    ("OpIndia", "opindia.com", 45),
    ("NDTV", "ndtv.com", 84),
    ("India Today", "indiatoday.in", 82),
    ("Firstpost", "firstpost.com", 80),
    ("WION", "wionews.com", 76),
    ("Scroll.in", "scroll.in", 82),
    ("Outlook India", "outlookindia.com", 81),
    ("Deccan Herald", "deccanherald.com", 85),
    ("The Tribune", "tribuneindia.com", 86),
    ("Nature", "nature.com", 99),
    ("Science", "science.org", 99),
    ("Scientific American", "scientificamerican.com", 95),
    ("MIT Technology Review", "technologyreview.com", 96),
    ("Wired", "wired.com", 88),
    ("TechCrunch", "techcrunch.com", 90),
    ("Space.com", "space.com", 92),
]


# ============================================================
# SEED
# ============================================================

async def run_master_seeder() -> None:
    print("=" * 70)
    print("SHESH9094 — MASTER INTELLIGENCE DATA SEEDER")
    print("=" * 70)

    print("[*] Database provider : Neon PostgreSQL")
    print("[*] Schema authority  : Alembic")
    print("[*] Seeder mode       : DATA ONLY")
    print("[*] Schema creation   : DISABLED")
    print()

    categories_added = 0
    sources_added = 0

    async with async_session_maker() as db:

        # ====================================================
        # CATEGORIES
        # ====================================================

        print(
            f"[*] Processing {len(CATEGORIES)} intelligence categories..."
        )

        for category_name in CATEGORIES:

            result = await db.execute(
                select(Category).where(
                    Category.name == category_name
                )
            )

            existing = result.scalars().first()

            if existing is None:
                db.add(
                    Category(
                        name=category_name,
                        description=(
                            f"Intelligence flow for {category_name}"
                        ),
                    )
                )

                categories_added += 1

        # ====================================================
        # SOURCES
        # ====================================================

        print(
            f"[*] Processing {len(SOURCES)} intelligence sources..."
        )

        for name, url, reputation_score in SOURCES:

            result = await db.execute(
                select(Source).where(
                    Source.url == url
                )
            )

            existing = result.scalars().first()

            if existing is None:
                db.add(
                    Source(
                        name=name,
                        url=url,
                        reputation_score=reputation_score,
                    )
                )

                sources_added += 1

        # ====================================================
        # COMMIT DATA
        # ====================================================

        await db.commit()

    print()
    print("=" * 70)
    print("MASTER SEEDER COMPLETE")
    print("=" * 70)
    print(f"Categories added : {categories_added}")
    print(f"Sources added    : {sources_added}")
    print()
    print("Schema changes   : NONE")
    print("Alembic required : YES")
    print("=" * 70)


if __name__ == "__main__":
    asyncio.run(run_master_seeder())
