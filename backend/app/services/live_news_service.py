"""
SHESH9094 Live News Intelligence Service v2.0
Fetches real-time news from multiple FREE RSS/Atom feeds.
Country-aware — supports 195 countries via regional and global sources.
No API key required.
"""
import httpx
import feedparser
import asyncio
import re
from datetime import datetime, timezone, date
from typing import List, Dict, Any, Optional
import hashlib
import logging

logger = logging.getLogger("SHESH9094_NEWS_ENGINE")

# ─────────────────────────────────────────────────────────────
#  INDIA-FOCUSED FEEDS (default / most detailed)
# ─────────────────────────────────────────────────────────────
INDIA_FEEDS = {
    "national": [
        ("The Hindu", "https://www.thehindu.com/news/national/?service=rss", "National"),
        ("Indian Express", "https://indianexpress.com/section/india/feed/", "National"),
        ("Times of India", "https://timesofindia.indiatimes.com/rssfeeds/296589292.cms", "National"),
        ("NDTV India", "https://feeds.feedburner.com/ndtvnews-india-news", "National"),
        ("Hindustan Times", "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml", "National"),
    ],
    "world": [
        ("The Hindu World", "https://www.thehindu.com/news/international/?service=rss", "International"),
        ("BBC World", "https://feeds.bbci.co.uk/news/world/rss.xml", "International"),
        ("Reuters World", "https://feeds.reuters.com/reuters/worldNews", "International"),
        ("Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml", "International"),
    ],
    "economy": [
        ("Economic Times", "https://economictimes.indiatimes.com/rssfeedstopstories.cms", "Economy"),
        ("Business Standard", "https://www.business-standard.com/rss/home_page_top_stories.rss", "Economy"),
        ("Mint", "https://www.livemint.com/rss/economy", "Economy"),
        ("Financial Express", "https://www.financialexpress.com/economy/feed/", "Economy"),
    ],
    "market": [
        ("ET Markets", "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms", "Markets"),
        ("Business Standard Markets", "https://www.business-standard.com/rss/markets-106.rss", "Markets"),
        ("Mint Markets", "https://www.livemint.com/rss/markets", "Markets"),
        ("Reuters Finance", "https://feeds.reuters.com/reuters/businessNews", "Markets"),
    ],
    "science": [
        ("The Hindu Sci-Tech", "https://www.thehindu.com/sci-tech/?service=rss", "Science & Technology"),
        ("BBC Science", "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml", "Science & Technology"),
        ("NDTV Science", "https://feeds.feedburner.com/ndtvnews-science", "Science & Technology"),
    ],
    "environment": [
        ("Down to Earth", "https://www.downtoearth.org.in/rss/latest-news", "Environment"),
        ("The Hindu Environment", "https://www.thehindu.com/sci-tech/energy-and-environment/?service=rss", "Environment"),
        ("BBC Environment", "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml", "Environment"),
    ],
    "polity": [
        ("The Hindu Politics", "https://www.thehindu.com/news/national/politics/?service=rss", "Polity & Governance"),
        ("Wire Politics", "https://thewire.in/category/politics/feed", "Polity & Governance"),
        ("Scroll Politics", "https://scroll.in/feed", "Polity & Governance"),
    ],
    "sports": [
        ("ESPN Cricinfo", "https://www.espncricinfo.com/rss/content/story/feeds/0.xml", "Sports"),
        ("Times of India Sports", "https://timesofindia.indiatimes.com/rssfeeds/4719148.cms", "Sports"),
        ("BBC Sport", "https://feeds.bbci.co.uk/sport/rss.xml", "Sports"),
        ("Hindustan Times Sports", "https://www.hindustantimes.com/feeds/rss/sports/rssfeed.xml", "Sports"),
    ],
}

# ─────────────────────────────────────────────────────────────
#  COUNTRY-SPECIFIC FEEDS
# ─────────────────────────────────────────────────────────────
COUNTRY_FEEDS: Dict[str, Dict[str, List[tuple]]] = {
    "US": {
        "national": [
            ("NPR News", "https://feeds.npr.org/1001/rss.xml", "National"),
            ("AP News", "https://rss.ap.org/rss/apf-topnews", "National"),
            ("Reuters US", "https://feeds.reuters.com/reuters/topNews", "National"),
            ("CBS News", "https://www.cbsnews.com/latest/rss/main", "National"),
        ],
        "market": [
            ("Reuters Finance", "https://feeds.reuters.com/reuters/businessNews", "Markets"),
            ("MarketWatch", "https://feeds.marketwatch.com/marketwatch/topstories/", "Markets"),
            ("CNBC", "https://feeds.nbcnews.com/nbcnews/public/money", "Markets"),
        ],
        "sports": [
            ("ESPN", "https://www.espn.com/espn/rss/news", "Sports"),
            ("CBS Sports", "https://www.cbssports.com/rss/headlines/", "Sports"),
            ("NBC Sports", "https://profiles.feedburner.com/NBCSports", "Sports"),
        ],
    },
    "GB": {
        "national": [
            ("BBC UK", "https://feeds.bbci.co.uk/news/uk/rss.xml", "National"),
            ("Guardian UK", "https://www.theguardian.com/uk-news/rss", "National"),
            ("Telegraph UK", "https://www.telegraph.co.uk/news/rss.xml", "National"),
        ],
        "market": [
            ("Financial Times", "https://www.ft.com/news-feed?format=rss", "Markets"),
            ("BBC Business", "https://feeds.bbci.co.uk/news/business/rss.xml", "Markets"),
        ],
        "sports": [
            ("BBC Sport", "https://feeds.bbci.co.uk/sport/rss.xml", "Sports"),
            ("Guardian Sport", "https://www.theguardian.com/sport/rss", "Sports"),
        ],
    },
    "AU": {
        "national": [
            ("ABC Australia", "https://www.abc.net.au/news/feed/51120/rss.xml", "National"),
            ("Sydney Morning Herald", "https://www.smh.com.au/rss/feed.xml", "National"),
            ("The Australian", "https://www.theaustralian.com.au/feed", "National"),
        ],
        "sports": [
            ("Fox Sports AU", "https://www.foxsports.com.au/rss", "Sports"),
            ("ABC Sport", "https://www.abc.net.au/news/feed/2942460/rss.xml", "Sports"),
        ],
    },
    "CA": {
        "national": [
            ("CBC Canada", "https://www.cbc.ca/cmlink/rss-topstories", "National"),
            ("Globe and Mail", "https://www.theglobeandmail.com/arc/outboundfeeds/rss/category/canada/", "National"),
            ("CTV News", "https://www.ctvnews.ca/rss/ctvnews-ca-top-stories-public-rss-1.822009", "National"),
        ],
        "market": [
            ("Globe Business", "https://www.theglobeandmail.com/arc/outboundfeeds/rss/category/business/", "Markets"),
        ],
    },
    "DE": {
        "national": [
            ("DW Germany", "https://rss.dw.com/rdf/rss-en-top", "National"),
            ("Spiegel International", "https://www.spiegel.de/international/index.rss", "National"),
        ],
        "market": [
            ("DW Business", "https://rss.dw.com/rdf/rss-en-bus", "Markets"),
        ],
    },
    "FR": {
        "national": [
            ("France24 EN", "https://www.france24.com/en/rss", "National"),
            ("RFI EN", "https://www.rfi.fr/en/rss", "National"),
        ],
    },
    "JP": {
        "national": [
            ("NHK World", "https://www3.nhk.or.jp/rss/news/cat0.xml", "National"),
            ("Japan Times", "https://www.japantimes.co.jp/news_category/national/feed/", "National"),
        ],
        "market": [
            ("Nikkei Asia", "https://asia.nikkei.com/rss/feed/nar", "Markets"),
        ],
    },
    "CN": {
        "national": [
            ("CGTN", "https://www.cgtn.com/subscribe/rss/section/world.xml", "National"),
            ("Xinhua EN", "http://www.xinhuanet.com/english/rss/worldrss.xml", "National"),
        ],
    },
    "AE": {
        "national": [
            ("Gulf News", "https://gulfnews.com/rss/uae", "National"),
            ("The National UAE", "https://www.thenationalnews.com/arc/outboundfeeds/rss/", "National"),
            ("Arab News", "https://www.arabnews.com/rss.xml", "National"),
        ],
        "market": [
            ("Gulf News Business", "https://gulfnews.com/rss/business", "Markets"),
        ],
    },
    "PK": {
        "national": [
            ("Dawn Pakistan", "https://www.dawn.com/feeds/home", "National"),
            ("Geo News", "https://www.geo.tv/rss/pakistan", "National"),
        ],
    },
    "BD": {
        "national": [
            ("Daily Star BD", "https://www.thedailystar.net/rss.xml", "National"),
            ("Prothom Alo EN", "https://en.prothomalo.com/feed/", "National"),
        ],
    },
    "ZA": {
        "national": [
            ("Mail & Guardian SA", "https://mg.co.za/feed/", "National"),
            ("News24 SA", "https://feeds.24.com/articles/news24/South_Africa/rss", "National"),
        ],
    },
    "BR": {
        "national": [
            ("DW Brazil", "https://rss.dw.com/rdf/rss-port-top", "National"),
        ],
        "market": [
            ("Reuters Brazil", "https://feeds.reuters.com/reuters/businessNews", "Markets"),
        ],
    },
    "RU": {
        "national": [
            ("RT International", "https://www.rt.com/rss/news/", "National"),
            ("TASS", "https://tass.com/rss/v2.xml", "National"),
        ],
    },
    "KR": {
        "national": [
            ("Korea Herald", "https://www.koreaherald.com/rss/rss030000000000.xml", "National"),
            ("Yonhap EN", "https://en.yna.co.kr/RSS/news.xml", "National"),
        ],
    },
    "SG": {
        "national": [
            ("Straits Times", "https://www.straitstimes.com/news/singapore/rss.xml", "National"),
            ("CNA Singapore", "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=10416", "National"),
        ],
    },
    "NZ": {
        "national": [
            ("NZ Herald", "https://www.nzherald.co.nz/arc/outboundfeeds/rss/category/nz/", "National"),
            ("RNZ", "https://feeds.radionz.co.nz/rn/stories", "National"),
        ],
    },
    "NG": {
        "national": [
            ("Premium Times NG", "https://www.premiumtimesng.com/feed", "National"),
            ("Vanguard NG", "https://www.vanguardngr.com/feed/", "National"),
        ],
    },
    "EG": {
        "national": [
            ("Ahram Online", "https://english.ahram.org.eg/rss.aspx", "National"),
        ],
    },
    "ES": {
        "national": [
            ("El País EN", "https://english.elpais.com/rss/", "National"),
        ],
    },
    "IT": {
        "national": [
            ("ANSA EN", "https://www.ansa.it/english/rss.xml", "National"),
        ],
    },
    "CH": {
        "national": [
            ("Swissinfo", "https://www.swissinfo.ch/eng/rss", "National"),
        ],
    },
    "BE": {
        "national": [
            ("Brussels Times", "https://www.brusselstimes.com/feed", "National"),
        ],
    },
    "QA": {
        "national": [
            ("Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml", "National"),
            ("Gulf Times", "https://www.gulf-times.com/rss", "National"),
        ],
    },
    "SA": {
        "national": [
            ("Arab News", "https://www.arabnews.com/rss.xml", "National"),
            ("Saudi Gazette", "https://saudigazette.com.sa/rss", "National"),
        ],
    },
    "ID": {
        "national": [
            ("Jakarta Post", "https://www.thejakartapost.com/rss", "National"),
        ],
    },
    "TH": {
        "national": [
            ("Bangkok Post", "https://www.bangkokpost.com/rss/data/topstories.xml", "National"),
        ],
    },
    "MY": {
        "national": [
            ("The Star", "https://www.thestar.com.my/rss/main/news", "National"),
        ],
    },
}

# ─────────────────────────────────────────────────────────────
#  GLOBAL FALLBACK FEEDS — when country has no specific feed
# ─────────────────────────────────────────────────────────────
GLOBAL_FEEDS = {
    "national": [
        ("Reuters World", "https://feeds.reuters.com/reuters/worldNews", "International"),
        ("BBC World", "https://feeds.bbci.co.uk/news/world/rss.xml", "International"),
        ("Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml", "International"),
        ("DW World", "https://rss.dw.com/rdf/rss-en-top", "International"),
    ],
    "market": [
        ("Reuters Finance", "https://feeds.reuters.com/reuters/businessNews", "Markets"),
    ],
    "sports": [
        ("BBC Sport", "https://feeds.bbci.co.uk/sport/rss.xml", "Sports"),
        ("ESPN", "https://www.espn.com/espn/rss/news", "Sports"),
    ],
}

# UPSC GS paper mapping
CATEGORY_TO_GS = {
    "National": "GS2",
    "International": "GS2",
    "Economy": "GS3",
    "Science & Technology": "GS3",
    "Environment": "GS3",
    "Polity & Governance": "GS2",
    "History": "GS1",
    "Geography": "GS1",
    "Ethics": "GS4",
    "Markets": "GS3",
    "Sports": "GS1",
}


async def _fetch_feed(client: httpx.AsyncClient, source_name: str, url: str, category: str) -> List[Dict[str, Any]]:
    """Fetch and parse a single RSS feed, return structured articles.
    
    CRITICAL: feedparser.parse() is synchronous and CPU-bound.
    We run it in a thread pool executor to avoid blocking the FastAPI event loop.
    Under load, blocking the event loop would cause all concurrent requests to stall.
    """
    articles = []
    try:
        resp = await client.get(url, timeout=8.0, follow_redirects=True)
        # Run synchronous feedparser in thread pool — prevents event loop blocking
        feed = await asyncio.to_thread(feedparser.parse, resp.text)

        for entry in feed.entries[:5]:  # max 5 per source
            title = getattr(entry, 'title', '').strip()
            link = getattr(entry, 'link', '').strip()
            summary = getattr(entry, 'summary', '') or getattr(entry, 'description', '')

            # Clean HTML from summary
            summary = re.sub(r'<[^>]+>', '', summary).strip()[:600]

            if not title or not link:
                continue

            # Parse published date
            pub_date = None
            if hasattr(entry, 'published_parsed') and entry.published_parsed:
                try:
                    pub_date = datetime(*entry.published_parsed[:6], tzinfo=timezone.utc).isoformat()
                except Exception:
                    pass
            if not pub_date:
                pub_date = datetime.now(timezone.utc).isoformat()

            gs_paper = CATEGORY_TO_GS.get(category, "GS2")
            relevance = _compute_upsc_relevance(title + " " + summary)

            articles.append({
                "id": _make_id(link),
                "title": title,
                "source": source_name,
                "source_url": link,
                "summary": summary or f"Latest {category} news from {source_name}.",
                "content_text": summary,
                "published_at": pub_date,
                "category": category,
                "gs_paper": gs_paper,
                "credibility": _source_credibility(source_name),
                "bias_score": 15,
                "isTrending": relevance > 60,
                "isBreaking": False,
                "relevance_score": relevance,
                "image_url": None,
                "read_time": max(2, len(summary.split()) // 200 + 1),
                "ai_summary": summary[:200] if summary else "",
                "smart_summary": (title + ". " + summary[:150]) if summary else title,
            })
    except Exception as e:
        logger.warning(f"[FEED FETCH] {source_name}: {e}")
    return articles


def _make_id(url: str) -> str:
    """Generate a stable numeric-like ID from URL."""
    return int(hashlib.md5(url.encode()).hexdigest()[:8], 16) % 9999999


def _source_credibility(source: str) -> int:
    HIGH = ["The Hindu", "BBC", "Reuters", "Economic Times", "NPR", "AP News", "Guardian", "Financial Times", "NHK", "ABC Australia", "CBC", "France24"]
    MED = ["NDTV", "Times of India", "Mint", "Wire", "Al Jazeera", "DW", "RT", "TASS", "Dawn", "Geo", "Scroll", "Gulf News", "Xinhua"]
    for h in HIGH:
        if h.lower() in source.lower():
            return 92
    for m in MED:
        if m.lower() in source.lower():
            return 78
    return 70


def _compute_upsc_relevance(text: str) -> int:
    """Score text for UPSC exam relevance."""
    text_lower = text.lower()
    keywords = [
        "india", "government", "policy", "supreme court", "parliament", "ministry",
        "economy", "gdp", "rbi", "agriculture", "environment", "climate", "upsc",
        "science", "technology", "international", "bilateral", "treaty", "election",
        "constitution", "fundamental", "directive", "governance", "welfare", "scheme",
        "isro", "defence", "army", "geopolitics", "g20", "brics", "g7", "un", "who",
        "law", "reform", "budget", "development", "infrastructure", "poverty", "education",
    ]
    score = sum(15 if kw in text_lower else 0 for kw in keywords)
    return min(score, 95)


def _get_feeds_for_country(country_code: Optional[str], categories: Optional[List[str]]) -> List[tuple]:
    """Select the right RSS feeds based on country and category filter."""
    country = (country_code or "IN").upper()

    # Get country-specific feeds or fall back to India feeds (most comprehensive)
    if country == "IN":
        source_map = INDIA_FEEDS
    elif country in COUNTRY_FEEDS:
        source_map = COUNTRY_FEEDS[country]
    else:
        # For countries without specific feeds, use global + India world feeds
        source_map = GLOBAL_FEEDS

    selected_cats = categories or list(source_map.keys())
    feeds = []
    for cat in selected_cats:
        if cat in source_map:
            feeds.extend(source_map[cat])
        elif cat in GLOBAL_FEEDS:
            feeds.extend(GLOBAL_FEEDS[cat])

    # Always add some global world feeds for broader context
    if not feeds:
        feeds = GLOBAL_FEEDS.get("national", [])

    return feeds


async def fetch_live_news(
    categories: Optional[List[str]] = None,
    limit: int = 30,
    country_code: Optional[str] = "IN"
) -> List[Dict[str, Any]]:
    """
    Main entry point: fetch live news from RSS sources concurrently.
    Country-aware: selects appropriate regional feeds.
    Returns deduplicated, date-sorted articles.
    """
    feeds_to_fetch = _get_feeds_for_country(country_code, categories)

    if not feeds_to_fetch:
        feeds_to_fetch = GLOBAL_FEEDS.get("national", [])

    async with httpx.AsyncClient(
        headers={"User-Agent": "SHESH9094-Intelligence/3.0 (Academic Research Platform)"},
        verify=False
    ) as client:
        tasks = [_fetch_feed(client, name, url, cat) for name, url, cat in feeds_to_fetch]
        results = await asyncio.gather(*tasks, return_exceptions=True)

    # Flatten & deduplicate by title
    seen_titles = set()
    all_articles = []
    for batch in results:
        if isinstance(batch, Exception):
            continue
        for art in batch:
            key = art["title"][:60].lower()
            if key not in seen_titles:
                seen_titles.add(key)
                all_articles.append(art)

    # Sort: today's articles first, then by publication date (newest first)
    today = date.today()
    def sort_key(a):
        try:
            pub = datetime.fromisoformat(a["published_at"].replace("Z", "+00:00"))
            is_today = pub.date() == today
        except Exception:
            is_today = False
        return (0 if is_today else 1, -a.get("relevance_score", 0))

    all_articles.sort(key=sort_key)
    
    # Final check: filter by country if we have enough articles, else keep mix
    country_specific = [a for a in all_articles if a.get("country_hint") == country_code]
    if len(country_specific) >= 10:
        return country_specific[:limit]
        
    return all_articles[:limit]


def get_today_in_history() -> List[Dict[str, str]]:
    """
    Returns historically significant events for today's exact date.
    UPSC-relevant. Date is always computed from the live server date.
    """
    today = date.today()
    month = today.month
    day = today.day

    HISTORY: Dict[tuple, List[Dict[str, str]]] = {
        (1, 1): [
            {"year": "1877", "event": "Queen Victoria proclaimed Empress of India at the Delhi Durbar."},
            {"year": "1995", "event": "World Trade Organization (WTO) comes into existence, replacing GATT."},
        ],
        (1, 12): [
            {"year": "1863", "event": "Swami Vivekananda born in Calcutta — key figure of Indian nationalism and Hindu philosophy."},
            {"year": "2010", "event": "Haiti earthquake kills over 200,000 people — one of the deadliest in recorded history."},
        ],
        (1, 15): [
            {"year": "1949", "event": "General K.M. Cariappa becomes the first Indian Commander-in-Chief of the Indian Army."},
            {"year": "1965", "event": "Hindi officially adopted as India's national language."},
        ],
        (1, 26): [
            {"year": "1950", "event": "India becomes a Republic — Constitution of India comes into force, replacing the Government of India Act."},
            {"year": "2001", "event": "Devastating earthquake strikes Bhuj, Gujarat, killing over 20,000 people."},
        ],
        (2, 4): [
            {"year": "1948", "event": "Ceylon (Sri Lanka) gains independence from British rule."},
            {"year": "1941", "event": "All India Radio formally established for broadcasting in India."},
        ],
        (2, 28): [
            {"year": "1935", "event": "Nylon polymer discovered by Wallace Carothers at DuPont — revolutionary material science."},
            {"year": "1986", "event": "Swedish PM Olof Palme assassinated in Stockholm."},
        ],
        (3, 23): [
            {"year": "1931", "event": "Bhagat Singh, Rajguru and Sukhdev executed at Lahore — Martyrs' Day."},
            {"year": "1956", "event": "Pakistan declared the world's first Islamic Republic."},
        ],
        (4, 1): [
            {"year": "1935", "event": "Reserve Bank of India (RBI) established — the nation's central banking institution."},
            {"year": "1973", "event": "India's Project Tiger launched to save the Bengal tiger from extinction."},
        ],
        (4, 5): [
            {"year": "1930", "event": "Mahatma Gandhi ends the Dandi March — defying the British salt tax."},
            {"year": "1994", "event": "Kurt Cobain of Nirvana found dead — symbolic end of the grunge era."},
        ],
        (4, 13): [
            {"year": "1919", "event": "Jallianwala Bagh Massacre — British troops fire on unarmed crowd in Amritsar, killing hundreds."},
            {"year": "1699", "event": "Khalsa Panth founded by Guru Gobind Singh on Baisakhi festival."},
        ],
        (4, 14): [
            {"year": "1891", "event": "Dr. B.R. Ambedkar born — architect of the Indian Constitution and champion of Dalit rights."},
            {"year": "1912", "event": "RMS Titanic sinks after hitting an iceberg in the North Atlantic."},
        ],
        (4, 15): [
            {"year": "1452", "event": "Leonardo da Vinci born — Renaissance polymath: painter, scientist, engineer."},
            {"year": "1955", "event": "McDonald's corporation founded by Ray Kroc in Des Plaines, Illinois."},
        ],
        (4, 18): [
            {"year": "1955", "event": "Albert Einstein dies at Princeton, New Jersey — one of history's greatest physicists."},
            {"year": "1980", "event": "Zimbabwe gains independence from Britain, Robert Mugabe becomes PM."},
        ],
        (4, 20): [
            {"year": "1972", "event": "Apollo 16 astronauts John Young and Charles Duke walk on the Moon."},
            {"year": "1999", "event": "Columbine High School massacre — 13 killed in Colorado, USA."},
        ],
        (4, 21): [
            {"year": "1526", "event": "First Battle of Panipat — Babur defeats Ibrahim Lodi, founding the Mughal Empire."},
            {"year": "1994", "event": "Former US Secretary of State Richard Nixon passes away."},
        ],
        (4, 22): [
            {"year": "1970", "event": "The first Earth Day celebrated globally, giving rise to the modern environmental movement."},
            {"year": "1994", "event": "Former US President Richard Nixon passes away at age 81."},
            {"year": "1915", "event": "First large-scale use of chemical weapons in World War I by Germany at Ypres."},
        ],
        (4, 23): [
            {"year": "1564", "event": "William Shakespeare born in Stratford-upon-Avon, England — world's greatest playwright."},
            {"year": "1985", "event": "Coca-Cola changes its formula to 'New Coke', later reverting due to public outcry."},
        ],
        (4, 24): [
            {"year": "1990", "event": "Hubble Space Telescope launched by NASA's Space Shuttle Discovery, revolutionizing astronomy."},
            {"year": "2013", "event": "Rana Plaza garment factory collapses in Bangladesh, killing 1,134 — deadliest garment industry disaster."},
        ],
        (4, 25): [
            {"year": "1859", "event": "Construction of the Suez Canal begins — connecting Mediterranean to Red Sea."},
            {"year": "1974", "event": "Carnation Revolution in Portugal peacefully ends decades of authoritarian rule."},
        ],
        (5, 1): [
            {"year": "1886", "event": "International Workers' Day (May Day) — Haymarket affair in Chicago leads to the 8-hour workday movement."},
            {"year": "1960", "event": "U-2 spy plane incident — US reconnaissance aircraft shot down over Soviet Union."},
        ],
        (5, 11): [
            {"year": "1998", "event": "India conducts Pokhran-II nuclear tests (Operation Shakti) — India becomes a declared nuclear state."},
            {"year": "1997", "event": "Deep Blue chess computer defeats Garry Kasparov in a match for the first time."},
        ],
        (6, 5): [
            {"year": "1972", "event": "UN Conference on Human Environment held in Stockholm — first major international environmental conference."},
            {"year": "1981", "event": "First cases of AIDS reported by the US CDC — beginning of the global AIDS epidemic."},
        ],
        (6, 25): [
            {"year": "1975", "event": "Prime Minister Indira Gandhi declares Emergency in India — suspended civil liberties for 21 months."},
            {"year": "1950", "event": "Korean War begins as North Korea invades South Korea."},
        ],
        (7, 4): [
            {"year": "1776", "event": "United States Declaration of Independence adopted — USA's Independence Day."},
            {"year": "2012", "event": "Discovery of Higgs Boson particle announced by CERN scientists."},
        ],
        (8, 6): [
            {"year": "1945", "event": "Atomic bomb dropped on Hiroshima, Japan — 80,000 killed instantly."},
            {"year": "1991", "event": "World Wide Web made publicly available by Tim Berners-Lee at CERN."},
        ],
        (8, 15): [
            {"year": "1947", "event": "India gains independence from British rule. Nehru delivers the 'Tryst with Destiny' speech."},
            {"year": "1971", "event": "Bahrain gains independence from Britain."},
            {"year": "1945", "event": "Japan announces surrender, ending World War II in the Pacific."},
        ],
        (9, 11): [
            {"year": "2001", "event": "Terrorist attacks on the US — 2,977 killed. Al-Qaeda hijackers crash planes into WTC and Pentagon."},
            {"year": "1971", "event": "Nikita Khrushchev, former Soviet leader, dies in Moscow."},
        ],
        (10, 2): [
            {"year": "1869", "event": "Mahatma Gandhi born in Porbandar, Gujarat — International Day of Non-Violence."},
            {"year": "1967", "event": "Thurgood Marshall becomes the first African-American Justice of the US Supreme Court."},
        ],
        (10, 24): [
            {"year": "1945", "event": "United Nations officially established with 51 founding member nations."},
            {"year": "2003", "event": "Concorde makes its final commercial flight, ending supersonic passenger travel."},
        ],
        (11, 19): [
            {"year": "1917", "event": "Indira Gandhi born — India's only female Prime Minister."},
            {"year": "1969", "event": "Apollo 12 astronauts land on the Moon for the second time."},
        ],
        (12, 25): [
            {"year": "1991", "event": "Soviet Union formally dissolved — end of the Cold War era."},
            {"year": "1925", "event": "Bhagat Singh imprisoned for dropping bombs in Central Legislative Assembly."},
        ],
    }

    events = HISTORY.get((month, day))
    if not events:
        events = [
            {"year": "N/A", "event": "Consulting intelligence archives for historical events on this date..."},
        ]
    return events


def get_article_of_the_day() -> Dict[str, str]:
    """Returns a rotating Constitution/Law article based on day of year."""
    today = date.today()
    day_of_year = today.timetuple().tm_yday

    ARTICLES = [
        {"number": "Article 1", "title": "Name and Territory of the Union", "gs": "GS2", "desc": "India, that is Bharat, shall be a Union of States. The territory of India shall comprise the States, Union territories and territories acquired."},
        {"number": "Article 12", "title": "Definition of State (Part III)", "gs": "GS2", "desc": "Definition of 'State' for enforcement of Fundamental Rights — includes the Government, Parliament, State Legislatures, and local authorities."},
        {"number": "Article 14", "title": "Right to Equality", "gs": "GS2", "desc": "The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India."},
        {"number": "Article 17", "title": "Abolition of Untouchability", "gs": "GS2", "desc": "Untouchability is abolished and its practice in any form is forbidden. Any discrimination on the basis of untouchability is punishable."},
        {"number": "Article 19", "title": "Freedom of Speech & Expression", "gs": "GS2", "desc": "All citizens have the right to freedom of speech, assembly, movement, residence, and profession, subject to reasonable restrictions."},
        {"number": "Article 21", "title": "Right to Life & Personal Liberty", "gs": "GS2", "desc": "No person shall be deprived of his life or personal liberty except according to procedure established by law."},
        {"number": "Article 21A", "title": "Right to Education", "gs": "GS2", "desc": "The State shall provide free and compulsory education to all children aged 6 to 14 years, added by the 86th Constitutional Amendment, 2002."},
        {"number": "Article 32", "title": "Right to Constitutional Remedies", "gs": "GS2", "desc": "Every citizen can move the Supreme Court for enforcement of Fundamental Rights. Dr. Ambedkar called this the 'heart and soul of the Constitution'."},
        {"number": "Article 44", "title": "Uniform Civil Code (DPSP)", "gs": "GS2", "desc": "A Directive Principle requiring the State to endeavour to secure a Uniform Civil Code for the citizens throughout India."},
        {"number": "Article 51A", "title": "Fundamental Duties", "gs": "GS2", "desc": "Added by 42nd Amendment (1976), lists 11 duties of every citizen — including respect for the Constitution, national symbols, and protection of environment."},
        {"number": "Article 72", "title": "Presidential Pardon Powers", "gs": "GS2", "desc": "The President has the power to grant pardons, reprieves, respites or remissions of punishment in certain cases, including death sentences."},
        {"number": "Article 74", "title": "Council of Ministers", "gs": "GS2", "desc": "There shall be a Council of Ministers with the Prime Minister as head to aid and advise the President, who shall act in accordance with their advice."},
        {"number": "Article 110", "title": "Definition of Money Bill", "gs": "GS2", "desc": "Defines what constitutes a Money Bill — related to taxation, government borrowing, and appropriation — which can only be introduced in Lok Sabha."},
        {"number": "Article 123", "title": "Presidential Ordinance Powers", "gs": "GS2", "desc": "When Parliament is not in session, the President may promulgate Ordinances on matters within Parliament's legislative competence."},
        {"number": "Article 148", "title": "Comptroller and Auditor General", "gs": "GS2", "desc": "Provides for India's independent CAG who audits all receipts and expenditure of the Union and State governments."},
        {"number": "Article 226", "title": "High Court Writ Jurisdiction", "gs": "GS2", "desc": "High Courts have the power to issue writs including habeas corpus, mandamus, prohibition, certiorari and quo warranto to enforce rights."},
        {"number": "Article 243", "title": "Panchayati Raj System", "gs": "GS2", "desc": "Provides for a three-tier Panchayati Raj system (73rd Amendment) for democratic decentralisation at the grassroots level."},
        {"number": "Article 280", "title": "Finance Commission", "gs": "GS3", "desc": "Mandates the President to constitute a Finance Commission every five years to recommend distribution of tax revenues between Centre and States."},
        {"number": "Article 324", "title": "Election Commission", "gs": "GS2", "desc": "Vests superintendence, direction and control of elections in the Election Commission of India — an independent constitutional body."},
        {"number": "Article 356", "title": "President's Rule", "gs": "GS2", "desc": "If the President is satisfied that a State government cannot function constitutionally, he may assume state government functions (used with care post-Bommai case)."},
        {"number": "Article 368", "title": "Amendment of the Constitution", "gs": "GS2", "desc": "Parliament can amend the Constitution by a special majority, though the 'basic structure' doctrine (Kesavananda Bharati case) limits such amendments."},
        {"number": "Article 370", "title": "Special Status (Abrogated 2019)", "gs": "GS2", "desc": "Formerly granted special autonomous status to Jammu & Kashmir. Abrogated by Parliament on August 5, 2019, through Presidential Order."},
    ]
    return ARTICLES[day_of_year % len(ARTICLES)]


def get_quote_of_the_day() -> Dict[str, str]:
    """Returns a rotating motivational/UPSC-relevant quote based on the actual date."""
    today = date.today()
    day_of_year = today.timetuple().tm_yday

    QUOTES = [
        {"text": "The mind is not a vessel to be filled, but a fire to be kindled.", "author": "Plutarch"},
        {"text": "Education is the most powerful weapon which you can use to change the world.", "author": "Nelson Mandela"},
        {"text": "A man who does not think for himself does not think at all.", "author": "Oscar Wilde"},
        {"text": "Knowledge is power. Information is liberating. Education is the premise of progress.", "author": "Kofi Annan"},
        {"text": "You have to dream before your dreams can come true.", "author": "A.P.J. Abdul Kalam"},
        {"text": "At the stroke of the midnight hour, when the world sleeps, India will awake to life and freedom.", "author": "Jawaharlal Nehru"},
        {"text": "Strength does not come from physical capacity. It comes from an indomitable will.", "author": "Mahatma Gandhi"},
        {"text": "The best way to find yourself is to lose yourself in the service of others.", "author": "Mahatma Gandhi"},
        {"text": "Arise, Awake, and Stop Not Till the Goal is Reached.", "author": "Swami Vivekananda"},
        {"text": "In a gentle way, you can shake the world.", "author": "Mahatma Gandhi"},
        {"text": "Freedom is not worth having if it does not include the freedom to make mistakes.", "author": "Mahatma Gandhi"},
        {"text": "The future belongs to those who learn more skills and combine them in creative ways.", "author": "Robert Greene"},
        {"text": "Service to others is the rent you pay for your room here on earth.", "author": "Muhammad Ali"},
        {"text": "We must be the change we wish to see in the world.", "author": "Mahatma Gandhi"},
        {"text": "An educated citizenry is a vital requisite for our survival as a free people.", "author": "Thomas Jefferson"},
        {"text": "Where knowledge is wealth and awareness is power.", "author": "Shesh9094 Platform Motto"},
        {"text": "The strength of the Constitution lies entirely in the determination of each citizen to defend it.", "author": "Albert Einstein"},
        {"text": "The secret of getting ahead is getting started.", "author": "Mark Twain"},
        {"text": "It does not matter how slowly you go as long as you do not stop.", "author": "Confucius"},
        {"text": "Excellence is not a destination; it is a continuous journey that never ends.", "author": "Brian Tracy"},
    ]
    return QUOTES[day_of_year % len(QUOTES)]
