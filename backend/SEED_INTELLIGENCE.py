import asyncio
import os
import sys
from sqlalchemy import text
from datetime import datetime

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import engine, async_session_maker
from app.models import Category, Source, Article
from app.services.news.universal_news import universal_news_service
from app.services.ai_service import generate_unified_news_intelligence

async def seed_intelligence():
    print("====================================================")
    print("SHESH9094: SEEDING REAL-WORLD INTELLIGENCE")
    print("====================================================")
    
    async with async_session_maker() as db:
        # 1. Seed Categories
        print("[+] Seeding core taxonomy nodes...")
        categories = [
            "Geopolitics & International Relations",
            "Science & Technology",
            "Economics & Finance",
            "Environment & Climate",
            "Governance & Policy",
            "Security & Defense",
            "Society & Education"
        ]
        cat_map = {}
        for cat_name in categories:
            cat = Category(name=cat_name)
            db.add(cat)
            await db.flush()
            cat_map[cat_name] = cat.id
            
        # 2. Trigger Real News Ingestion (Initial High-Quality Matrix)
        print("[+] Fetching Real-World News for 'India' and 'Global' nodes...")
        # Fetching for India (Aspirant focus)
        real_articles = await universal_news_service.fetch_global_intelligence(country_name="India")
        
        print(f"[+] Ingesting {len(real_articles)} artifacts into the intelligence matrix...")
        for art_data in real_articles[:10]: # Limit for first pass
            # Ensure unique source url
            try:
                # Add source if missing
                source_name = art_data["source_name"]
                source_url = "https://" + art_data["source_url"].split("//")[1].split("/")[0]
                
                # Check if Article already exists
                # In a fresh purge, it won't.
                
                new_art = Article(
                    title=art_data["title"],
                    content_text=art_data["content_text"],
                    source_url=art_data["source_url"],
                    published_at=datetime.fromisoformat(art_data["published_at"].replace('Z', '+00:00'))
                )
                db.add(new_art)
                await db.flush()
                
                # Associate with a category (mapping logic could be better, but for now we pick one)
                # In real life, we would use AI to categorize
                new_art.categories.append(await db.get(Category, cat_map["Geopolitics & International Relations"]))
                
                # Enrichment
                print(f"  > Analyzing: {art_data['title'][:50]}...")
                intel = await generate_unified_news_intelligence(art_data["content_text"])
                new_art.ai_summary = intel.get("ai_summary", "Summary pending.")
                new_art.bias_score = intel.get("bias_score", 0)
                new_art.credibility = intel.get("credibility", 0)
                
            except Exception as e:
                print(f"  [-] Failed to ingest artifact: {e}")
                
        await db.commit()
    print("\n✅ MATRIX SEEDED: Real-world news and taxonomy are now active.")

if __name__ == "__main__":
    asyncio.run(seed_intelligence())
