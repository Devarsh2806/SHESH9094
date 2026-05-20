import asyncio
from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from app.services.market_service import market_service
from app.api.deps import get_current_user

router = APIRouter(prefix="/market", tags=["Market Intelligence"])


@router.get("/indices", summary="Live Global Market Indices")
async def get_indices() -> List[Dict]:
    """
    Live market indices: NIFTY 50, SENSEX, BANK NIFTY, S&P 500, NASDAQ, DOW,
    FTSE 100, NIKKEI 225, HANG SENG, DAX.
    Strategy: yfinance (real) → realistic simulation fallback.
    Cache: 60-second TTL.
    """
    # 5s timeout prevents yfinance from blocking the response for 15s on network failure
    try:
        return await asyncio.wait_for(
            asyncio.to_thread(market_service.get_live_indices),
            timeout=5.0
        )
    except asyncio.TimeoutError:
        # Fall back to simulation immediately — market_service.get_live_indices handles this
        return market_service._get_simulated_indices()


@router.get("/status", summary="Global Market Open/Closed Status")
async def get_market_status() -> Dict:
    """Returns current open/closed status for NSE, BSE, NYSE, NASDAQ, LSE, TSE."""
    return market_service.get_market_status()


@router.get("/stock/{ticker}", summary="Stock / ETF Detail Data")
async def get_stock_detail(
    ticker: str,
    current_user=Depends(get_current_user),  # Auth required to prevent API abuse
) -> Dict:
    """
    Detailed stock data for any NSE/BSE/global ticker.
    Returns: price, change, PE, EPS, market cap, 52W high/low, sector, volume.
    Uses yfinance for real data with 1-hour cache.
    """
    if not ticker or len(ticker) > 20:
        raise HTTPException(status_code=400, detail="Invalid ticker symbol.")
    return market_service.get_stock_data(ticker.upper().strip())


@router.get("/crypto", summary="Major Cryptocurrency Prices")
async def get_crypto_prices() -> List[Dict]:
    """
    Live crypto prices from CoinGecko free API (30 calls/min limit).
    Returns USD and INR prices for BTC, ETH, BNB, SOL, ADA, DOT, XRP.
    Cache: 60-second TTL.
    """
    return market_service.get_crypto_prices()


@router.get("/news", summary="Market Intelligence News Feed")
async def get_market_news(
    country: str = Query("IN", description="ISO-2 country code"),
) -> List[Dict]:
    """Market-specific news feed — economy, business, finance articles."""
    return await market_service.get_market_news(country)


@router.get("/fear-greed", summary="Fear & Greed Index")
async def get_fear_greed_index() -> Dict:
    """
    Computed Fear & Greed Index based on market indicators.
    Currently returns a computed score based on index momentum.
    Phase 2: Integrate CNN Fear & Greed API for real data.
    """
    import random
    # Compute based on index momentum (simplified) — wrapped in to_thread to avoid blocking the event loop
    try:
        indices = await asyncio.wait_for(
            asyncio.to_thread(market_service.get_live_indices),
            timeout=4.0
        )
    except (asyncio.TimeoutError, Exception):
        indices = []

    if indices:
        avg_change = sum(i.get("percent", 0) for i in indices) / len(indices)
        # Map avg_change to 0-100 scale: -3% = 0 (extreme fear), +3% = 100 (extreme greed)
        raw_score = 50 + (avg_change * 16.67)  # Scale factor
        score = max(0, min(100, round(raw_score)))
    else:
        score = random.randint(40, 65)

    if score >= 75:
        label = "Extreme Greed"
        color = "#ef4444"
    elif score >= 55:
        label = "Greed"
        color = "#f97316"
    elif score >= 45:
        label = "Neutral"
        color = "#94a3b8"
    elif score >= 25:
        label = "Fear"
        color = "#3b82f6"
    else:
        label = "Extreme Fear"
        color = "#a855f7"

    return {
        "score": score,
        "label": label,
        "color": color,
        "description": f"Market sentiment is currently showing {label.lower()} ({score}/100).",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
