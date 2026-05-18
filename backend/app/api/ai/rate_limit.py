"""
AI Rate Limiting — SHESH9094
==============================
Per-user, per-endpoint rate limiter for all AI inference endpoints.
Prevents cost explosion from single users hammering Groq/Gemini APIs.

Limits (conservative for free-tier API keys):
  summarize  : 10 req / 60 s per user
  translate  : 20 req / 60 s per user
  flashcard  : 5  req / 60 s per user
  assistant  : 15 req / 60 s per user
  bias       : 10 req / 60 s per user
  ocr        : 5  req / 60 s per user

Architecture:
  - In-memory per-user sliding window (same pattern as IP rate limiter in main.py)
  - Key: user_id:endpoint_name
  - Thread-safe for single-process FastAPI (async event loop)
  - Memory: auto-purged every 5 minutes (stale entries dropped)
  - No Redis required — upgrade path available if needed

Usage:
  from app.api.ai.rate_limit import ai_rate_limit
  router.post("/") + Depends(ai_rate_limit("summarize"))
"""
import time
import logging
from collections import defaultdict
from fastapi import Depends, HTTPException, status

from app.api.deps import get_current_user
from app.models.user import User

logger = logging.getLogger("shesh9094.ai_rate_limit")

# Per-user, per-endpoint sliding window store
# Key: "user_id:endpoint" → [timestamps]
_ai_rate_store: dict[str, list[float]] = defaultdict(list)
_last_purge: float = time.time()
_PURGE_INTERVAL = 300  # 5 minutes

# Limits: endpoint_name → (max_requests, window_seconds)
_AI_LIMITS: dict[str, tuple[int, int]] = {
    "summarize": (10, 60),
    "translate":  (20, 60),
    "flashcard":  (5,  60),
    "assistant":  (15, 60),
    "bias":       (10, 60),
    "ocr":        (5,  60),
}


def _purge_stale() -> None:
    global _last_purge
    now = time.time()
    if now - _last_purge < _PURGE_INTERVAL:
        return
    _last_purge = now
    max_window = max(w for _, w in _AI_LIMITS.values())
    stale = [k for k, ts in _ai_rate_store.items()
             if not ts or (now - max(ts)) > max_window * 2]
    for k in stale:
        del _ai_rate_store[k]
    if stale:
        logger.info("ai_rate_purge", extra={"event": "ai_rate_purge", "removed": len(stale)})


def ai_rate_limit(endpoint: str):
    """
    FastAPI dependency factory. Returns a dependency that enforces
    per-user rate limiting for the named AI endpoint.

    Usage:
        @router.post("/", dependencies=[Depends(ai_rate_limit("summarize"))])

    Raises 429 if the user exceeds the configured limit.
    """
    max_req, window = _AI_LIMITS.get(endpoint, (10, 60))

    async def _check(current_user: User = Depends(get_current_user)) -> None:
        _purge_stale()
        key = f"{current_user.id}:{endpoint}"
        now = time.time()
        # Slide the window: drop timestamps older than window
        _ai_rate_store[key] = [t for t in _ai_rate_store[key] if now - t < window]
        if len(_ai_rate_store[key]) >= max_req:
            logger.warning(
                "ai_rate_exceeded",
                extra={
                    "event": "ai_rate_limit",
                    "endpoint": endpoint,
                    "user_id": current_user.id,
                    "count": len(_ai_rate_store[key]),
                    "limit": max_req,
                    "window": window,
                },
            )
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "error": f"AI rate limit exceeded. Max {max_req} requests per {window}s for /{endpoint}.",
                    "retry_after_seconds": window,
                },
                headers={"Retry-After": str(window)},
            )
        _ai_rate_store[key].append(now)

    return _check
