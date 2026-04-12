import feedparser
from bs4 import BeautifulSoup
from typing import List, Dict

# Example Public RSS Feeds (100% Free and Unlimited scale logic)
RSS_FEEDS = [
    {"category": "Technology & AI", "url": "http://feeds.bbci.co.uk/news/technology/rss.xml"},
    {"category": "Indian Polity & Governance", "url": "https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms"} # Primary target for UPSC students
]

def clean_html(raw_html: str) -> str:
    """Removes HTML artifacts from RSS feeds, preparing pure strings for the LLM."""
    if not raw_html:
        return ""
    soup = BeautifulSoup(raw_html, "html.parser")
    return soup.get_text(separator=" ").strip()

async def fetch_rss_news() -> List[Dict]:
    """Mass scrapes external free news RSS links and normalizes the data streams."""
    scraped_articles = []
    
    for feed in RSS_FEEDS:
        parsed = feedparser.parse(feed["url"])
        
        # Limiting to top 3 fresh nodes per execution to maintain dev loop speed
        for entry in parsed.entries[:3]:
            raw_content = getattr(entry, "description", getattr(entry, "summary", ""))
            clean_content = clean_html(raw_content)
            
            # Filter garbage nodes
            if not clean_content:
                continue
                
            scraped_articles.append({
                "title": entry.title,
                "source_url": entry.link,
                "content_text": clean_content,
                "category_name": feed["category"]
            })
            
    return scraped_articles
