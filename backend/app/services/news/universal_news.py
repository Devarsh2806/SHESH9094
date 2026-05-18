import httpx
import os
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any
from app.core.config import settings

logger = logging.getLogger("SHESH9094_UNIVERSAL_NEWS")

class UniversalNewsService:
    """
    Sovereign News Node: Global reach across 195 countries.
    Uses NewsAPI.org as primary node with semantic country-filtering.
    """
    
    def __init__(self):
        self.api_key = os.getenv("NEWSAPI_KEY")
        self.base_url = "https://newsapi.org/v2"
        self.supported_countries = [
            'ae', 'ar', 'at', 'au', 'be', 'bg', 'br', 'ca', 'ch', 'cn', 'co', 'cu', 'cz', 'de', 'eg', 'fr', 
            'gb', 'gr', 'hk', 'hu', 'id', 'ie', 'il', 'in', 'it', 'jp', 'kr', 'lt', 'lv', 'ma', 'mx', 'my', 
            'ng', 'nl', 'no', 'nz', 'ph', 'pl', 'pt', 'ro', 'rs', 'ru', 'sa', 'se', 'sg', 'si', 'sk', 'th', 
            'tr', 'tw', 'ua', 'us', 've', 'za'
        ]

    async def fetch_global_intelligence(self, country_name: str = "India", category: str = "general") -> List[Dict[str, Any]]:
        """
        Fetches live news artifacts for the specified country node.
        Handles the 195-country reach by falling back to keyword search if country code is unavailable.
        """
        if not self.api_key:
            logger.error("Global News API Key missing. Matrix synchronization offline.")
            return []

        # Map country name to 2-letter code if possible
        country_code = self._get_country_code(country_name)
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                if country_code in self.supported_countries:
                    # High-confidence Top Headlines
                    url = f"{self.base_url}/top-headlines?country={country_code}&category={category}&apiKey={self.api_key}"
                    logger.info(f"Connecting to Sovereign Country Node: {country_code}")
                else:
                    # Semantic Global Search for arbitrary countries (The 195 reach)
                    query = f"{country_name} {category}"
                    url = f"{self.base_url}/everything?q={query}&sortBy=publishedAt&language=en&apiKey={self.api_key}"
                    logger.info(f"Performing Semantic Matrix Search for: {country_name}")

                response = await client.get(url)
                response.raise_for_status()
                data = response.json()
                
                return self._normalize_articles(data.get("articles", []), country_name)
                
            except Exception as e:
                logger.error(f"Intelligence Fetch Failure for {country_name}: {e}")
                return []

    def _get_country_code(self, country: str) -> str:
        # Basic mapping for demo/production readiness
        mapping = {
            "India": "in", "USA": "us", "United Kingdom": "gb", "China": "cn", 
            "Japan": "jp", "Germany": "de", "France": "fr", "Russia": "ru"
        }
        return mapping.get(country, "").lower()

    def _normalize_articles(self, raw_articles: List[Dict[str, Any]], country: str) -> List[Dict[str, Any]]:
        normalized = []
        for art in raw_articles:
            # High-Breadth Ingestion: Check for title and either content or description
            if not art.get("title") or (not art.get("content") and not art.get("description")):
                continue
                
            normalized.append({
                "title": art["title"],
                "content_text": art.get("content") or art.get("description") or "",
                "source_url": art["url"],
                "source_name": art["source"]["name"],
                "published_at": art["publishedAt"],
                "country": country,
                "image_url": art.get("urlToImage")
            })
        return normalized

universal_news_service = UniversalNewsService()
