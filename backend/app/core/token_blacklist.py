"""
JWT Token Blacklist — SHESH9094
=================================
In-memory token revocation store. Backed by a TTL-aware set so revoked tokens
are automatically expired when their natural JWT expiry passes, preventing
unbounded memory growth.

Architecture decision:
  - Redis is NOT required for single-process deployment (Render/Railway free tier).
  - If REDIS_URL is configured, this module is a candidate for Redis SET upgrade.
  - Current implementation: thread-safe for single-process async (FastAPI).
  - Keys: SHA-256 hash of the raw JWT string (never store the token itself).
  - Value: expiry timestamp (float UTC) — used for cleanup.

Usage:
  from app.core.token_blacklist import blacklist
  blacklist.revoke(token_string, expires_at_utc_timestamp)
  blacklist.is_revoked(token_string)  # → bool
"""
import hashlib
import logging
import time
from threading import Lock

logger = logging.getLogger("shesh9094.token_blacklist")

_CLEANUP_INTERVAL = 300  # Run cleanup every 5 minutes


class TokenBlacklist:
    """
    Thread-safe in-memory JWT revocation store.
    Entries auto-expire when the JWT's natural exp passes — zero memory leak.
    """

    def __init__(self):
        # { token_hash: expiry_unix_ts }
        self._store: dict[str, float] = {}
        self._lock = Lock()
        self._last_cleanup: float = time.time()

    @staticmethod
    def _hash(token: str) -> str:
        """Store hash of token, never the raw token string."""
        return hashlib.sha256(token.encode("utf-8")).hexdigest()

    def revoke(self, token: str, expires_at: float) -> None:
        """
        Add token to blacklist until its natural expiry.

        Args:
            token: Raw JWT string.
            expires_at: Unix timestamp (UTC) from the JWT 'exp' claim.
        """
        token_hash = self._hash(token)
        with self._lock:
            self._store[token_hash] = expires_at
        logger.info(
            "token_revoked",
            extra={"event": "token_revoked", "hash_prefix": token_hash[:8]},
        )
        self._cleanup_if_due()

    def is_revoked(self, token: str) -> bool:
        """
        Returns True if the token has been revoked.
        Expired entries are implicitly treated as not-revoked (they've naturally expired anyway).
        """
        token_hash = self._hash(token)
        now = time.time()
        with self._lock:
            exp = self._store.get(token_hash)
            if exp is None:
                return False
            # If the token's natural expiry has already passed, it's dead anyway
            if exp < now:
                del self._store[token_hash]
                return False
            return True

    def _cleanup_if_due(self) -> None:
        """Purge all entries whose JWT expiry has already passed."""
        now = time.time()
        if now - self._last_cleanup < _CLEANUP_INTERVAL:
            return
        with self._lock:
            expired = [h for h, exp in self._store.items() if exp < now]
            for h in expired:
                del self._store[h]
            self._last_cleanup = now
        if expired:
            logger.info(
                "blacklist_cleanup",
                extra={"event": "blacklist_purge", "removed": len(expired), "remaining": len(self._store)},
            )

    @property
    def revoked_count(self) -> int:
        """Number of actively revoked tokens (for monitoring)."""
        with self._lock:
            return len(self._store)


# Singleton
blacklist = TokenBlacklist()
