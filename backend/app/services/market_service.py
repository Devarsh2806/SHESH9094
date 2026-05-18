"""
Market Intelligence Service — Real Data Integration
Uses yfinance for live market data with intelligent caching and fallback.
Supports Indian markets (NSE/BSE), global indices, commodities, forex, and crypto.
"""
import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import Dict, List, Optional, Any
from functools import lru_cache
import time

logger = logging.getLogger(__name__)

# ─── Simple in-memory cache with TTL ─────────────────────────────────────────
_cache: Dict[str, tuple] = {}  # key → (data, expires_at)
CACHE_TTL_LIVE = 60       # 60 seconds for live prices
CACHE_TTL_FUNDAMENTALS = 3600  # 1 hour for fundamental data


def _get_cache(key: str) -> Optional[Any]:
    if key in _cache:
        data, expires_at = _cache[key]
        if time.time() < expires_at:
            return data
        del _cache[key]
    return None


def _set_cache(key: str, data: Any, ttl: int = CACHE_TTL_LIVE):
    _cache[key] = (data, time.time() + ttl)


# ─── Static realistic base values (2026) ────────────────────────────────────
BASE_INDICES = [
    {"symbol": "^NSEI", "display": "NIFTY 50", "name": "NSE India", "base_price": 24500.00, "country": "IN", "currency": "₹"},
    {"symbol": "^BSESN", "display": "SENSEX", "name": "BSE India", "base_price": 81200.00, "country": "IN", "currency": "₹"},
    {"symbol": "^NSEBANK", "display": "BANK NIFTY", "name": "NSE Banking", "base_price": 52300.00, "country": "IN", "currency": "₹"},
    {"symbol": "^GSPC", "display": "S&P 500", "name": "USA", "base_price": 5350.00, "country": "US", "currency": "$"},
    {"symbol": "^IXIC", "display": "NASDAQ", "name": "USA Tech", "base_price": 17200.00, "country": "US", "currency": "$"},
    {"symbol": "^DJI", "display": "DOW JONES", "name": "USA Blue Chip", "base_price": 42800.00, "country": "US", "currency": "$"},
    {"symbol": "^FTSE", "display": "FTSE 100", "name": "UK", "base_price": 8200.00, "country": "GB", "currency": "£"},
    {"symbol": "^N225", "display": "NIKKEI 225", "name": "Japan", "base_price": 40500.00, "country": "JP", "currency": "¥"},
    {"symbol": "^HSI", "display": "HANG SENG", "name": "Hong Kong", "base_price": 17800.00, "country": "HK", "currency": "HK$"},
    {"symbol": "^GDAXI", "display": "DAX", "name": "Germany", "base_price": 19200.00, "country": "DE", "currency": "€"},
]


def _try_yfinance_index(symbol: str) -> Optional[Dict]:
    """Attempt to fetch real data from yfinance. Returns None on failure."""
    try:
        import yfinance as yf
        ticker = yf.Ticker(symbol)
        info = ticker.fast_info
        if hasattr(info, 'last_price') and info.last_price:
            return {
                "price": round(float(info.last_price), 2),
                "prev_close": round(float(info.previous_close or info.last_price), 2),
            }
    except Exception as e:
        logger.debug(f"yfinance unavailable for {symbol}: {e}")
    return None


def _generate_realistic_price(base_price: float) -> Dict:
    """Generate statistically realistic market movement."""
    import random
    # Market hours check (simplified)
    now = datetime.now()
    is_weekend = now.weekday() >= 5
    if is_weekend:
        fluctuation = random.gauss(0, 0.002)  # Very small after-hours movement
    else:
        fluctuation = random.gauss(0.0002, 0.008)  # Daily drift + noise

    current = base_price * (1 + fluctuation)
    change = current - base_price
    percent = (change / base_price) * 100
    return {
        "price": round(current, 2),
        "change": round(change, 2),
        "percent": round(percent, 2),
    }


class MarketService:
    """
    Enterprise-grade market intelligence service.
    Strategy: Try yfinance first → fall back to realistic simulation.
    Caches all responses to prevent excessive external API calls.
    """

    def get_live_indices(self) -> List[Dict]:
        """Fetch live market indices with yfinance + intelligent fallback."""
        cache_key = "live_indices"
        cached = _get_cache(cache_key)
        if cached:
            return cached

        results = []
        for index in BASE_INDICES:
            # Try real data first
            real_data = _try_yfinance_index(index["symbol"])
            if real_data:
                prev = real_data["prev_close"]
                price = real_data["price"]
                change = price - prev
                percent = (change / prev) * 100 if prev else 0
                entry = {
                    "symbol": index["display"],
                    "name": index["name"],
                    "price": price,
                    "change": round(change, 2),
                    "percent": round(percent, 2),
                    "country": index["country"],
                    "currency": index["currency"],
                    "source": "live",
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                }
            else:
                # Realistic simulation fallback
                price_data = _generate_realistic_price(index["base_price"])
                entry = {
                    "symbol": index["display"],
                    "name": index["name"],
                    "price": price_data["price"],
                    "change": price_data["change"],
                    "percent": price_data["percent"],
                    "country": index["country"],
                    "currency": index["currency"],
                    "source": "simulated",
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                }
            results.append(entry)

        _set_cache(cache_key, results, CACHE_TTL_LIVE)
        return results

    def get_stock_data(self, ticker: str) -> Dict:
        """Fetch detailed stock data for any ticker symbol."""
        cache_key = f"stock_{ticker.upper()}"
        cached = _get_cache(cache_key)
        if cached:
            return cached

        try:
            import yfinance as yf
            t = yf.Ticker(ticker)
            info = t.info or {}
            hist = t.history(period="5d")

            price = info.get('currentPrice') or info.get('regularMarketPrice') or \
                    info.get('previousClose') or 0
            prev = info.get('previousClose') or price
            change = price - prev if prev else 0
            pct = (change / prev * 100) if prev else 0

            data = {
                "ticker": ticker.upper(),
                "name": info.get('longName') or info.get('shortName') or ticker,
                "exchange": info.get('exchange', 'NSE'),
                "price": round(float(price), 2),
                "change": round(float(change), 2),
                "percent": round(float(pct), 2),
                "currency": info.get('currency', 'INR'),
                "market_cap": info.get('marketCap'),
                "pe_ratio": info.get('trailingPE'),
                "eps": info.get('trailingEps'),
                "52w_high": info.get('fiftyTwoWeekHigh'),
                "52w_low": info.get('fiftyTwoWeekLow'),
                "volume": info.get('regularMarketVolume'),
                "avg_volume": info.get('averageVolume'),
                "dividend_yield": info.get('dividendYield'),
                "beta": info.get('beta'),
                "sector": info.get('sector'),
                "industry": info.get('industry'),
                "source": "live",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
            _set_cache(cache_key, data, CACHE_TTL_FUNDAMENTALS)
            return data
        except Exception as e:
            logger.warning(f"yfinance stock lookup failed for {ticker}: {e}")
            return {
                "ticker": ticker.upper(),
                "name": ticker,
                "error": "Unable to fetch live data. Please try again.",
                "source": "error",
            }

    def get_market_status(self) -> Dict:
        """Return current market open/closed status for major exchanges."""
        now = datetime.now(timezone.utc)
        hour = now.hour
        weekday = now.weekday()  # 0=Monday, 6=Sunday

        is_weekday = weekday < 5

        # NSE: 9:15 AM - 3:30 PM IST (UTC+5:30 = 3:45-10:00 UTC)
        nse_open = is_weekday and (3 <= hour < 10)
        # NYSE: 9:30 AM - 4:00 PM EST (UTC-5 = 14:30-21:00 UTC)
        nyse_open = is_weekday and (14 <= hour < 21)

        return {
            "NSE": "OPEN" if nse_open else "CLOSED",
            "BSE": "OPEN" if nse_open else "CLOSED",
            "NYSE": "OPEN" if nyse_open else "CLOSED",
            "NASDAQ": "OPEN" if nyse_open else "CLOSED",
            "LSE": "OPEN" if is_weekday and (8 <= hour < 16) else "CLOSED",
            "TSE": "OPEN" if is_weekday and (0 <= hour < 6) else "CLOSED",  # Japan 9-15 JST = 0-6 UTC
            "timestamp": now.isoformat(),
        }

    def get_crypto_prices(self) -> List[Dict]:
        """Fetch major crypto prices from CoinGecko free API."""
        cache_key = "crypto_prices"
        cached = _get_cache(cache_key)
        if cached:
            return cached

        try:
            import requests
            url = "https://api.coingecko.com/api/v3/simple/price"
            params = {
                "ids": "bitcoin,ethereum,binancecoin,solana,cardano,polkadot,ripple",
                "vs_currencies": "usd,inr",
                "include_24hr_change": "true"
            }
            resp = requests.get(url, params=params, timeout=5)
            if resp.status_code == 200:
                raw = resp.json()
                results = []
                NAMES = {
                    "bitcoin": "Bitcoin", "ethereum": "Ethereum",
                    "binancecoin": "BNB", "solana": "Solana",
                    "cardano": "Cardano", "polkadot": "Polkadot", "ripple": "XRP"
                }
                SYMBOLS = {
                    "bitcoin": "BTC", "ethereum": "ETH",
                    "binancecoin": "BNB", "solana": "SOL",
                    "cardano": "ADA", "polkadot": "DOT", "ripple": "XRP"
                }
                for coin_id, data in raw.items():
                    results.append({
                        "name": NAMES.get(coin_id, coin_id),
                        "symbol": SYMBOLS.get(coin_id, coin_id.upper()),
                        "price_usd": data.get("usd", 0),
                        "price_inr": data.get("inr", 0),
                        "change_24h": round(data.get("usd_24h_change", 0), 2),
                        "source": "coingecko",
                    })
                _set_cache(cache_key, results, CACHE_TTL_LIVE)
                return results
        except Exception as e:
            logger.warning(f"CoinGecko API failed: {e}")

        # Fallback static
        return [
            {"name": "Bitcoin", "symbol": "BTC", "price_usd": 95000, "price_inr": 7900000, "change_24h": 1.2, "source": "simulated"},
            {"name": "Ethereum", "symbol": "ETH", "price_usd": 3200, "price_inr": 265600, "change_24h": -0.8, "source": "simulated"},
        ]

    @staticmethod
    async def get_market_news(country: str = "IN") -> List[Dict]:
        """Fetch market-specific intelligence from RSS feeds."""
        from app.services.live_news_service import fetch_live_news
        try:
            articles = await fetch_live_news(
                categories=["economy", "market"],
                limit=15,
                country_code=country
            )
            return articles
        except Exception:
            return []


market_service = MarketService()
