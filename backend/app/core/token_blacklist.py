"""
JWT Token Blacklist — SHESH9094
=================================
In-memory token revocation store with optional file-backed persistence.

Architecture decision:
  - Redis is NOT required for single-process deployment (Render/Railway free tier).
  - If REDIS_URL is configured, this module is a candidate for Redis SET upgrade.
  - Current implementation: thread-safe for single-process async (FastAPI).
  - Keys: SHA-256 hash of the raw JWT string (never store the token itself).
  - Value: expiry timestamp (float UTC) — used for cleanup.

Persistence:
  - At startup, expired entries are filtered out automatically.
  - At shutdown / periodic flush, valid entries are written to
    BLACKLIST_PERSISTENCE_FILE (env var) or backend/storage/token_blacklist.json.
  - This survives server restarts within the token's natural TTL.

Usage:
  from app.core.token_blacklist import blacklist
  blacklist.revoke(token_string, expires_at_utc_timestamp)
  blacklist.is_revoked(token_string)  # → bool
"""
import hashlib
import json
import logging
import os
import time
from pathlib import Path
from threading import Lock

logger = logging.getLogger("shesh9094.token_blacklist")

_CLEANUP_INTERVAL = 300  # Run cleanup every 5 minutes

# ── Persistence file — survives server restarts ────────────────────────────────
_DEFAULT_PERSIST_PATH = (
    Path(__file__).resolve().parents[3]
    / "storage"
    / "token_blacklist.json"
)

_TEST_PERSIST_PATH = (
    Path(__file__).resolve().parents[3]
    / "storage"
    / "test_token_blacklist.json"
)

_PERSIST_PATH = Path(
    os.environ.get(
        "BLACKLIST_PERSISTENCE_FILE",
        str(_TEST_PERSIST_PATH if os.environ.get("TESTING") == "1"
            else _DEFAULT_PERSIST_PATH),
    )
)


def _load_persisted() -> dict[str, float]:
    """Load non-expired entries from persistence in production only."""
    if os.environ.get("TESTING") == "1":
        return {}

    try:
        _PERSIST_PATH.parent.mkdir(parents=True, exist_ok=True)
        if _PERSIST_PATH.exists():
            raw = json.loads(_PERSIST_PATH.read_text(encoding="utf-8"))
            now = time.time()
            valid = {
                h: exp
                for h, exp in raw.items()
                if isinstance(exp, (int, float)) and exp > now
            }
            if valid:
                logger.info(
                    "blacklist_loaded",
                    extra={"event": "blacklist_loaded", "count": len(valid)},
                )
            return valid
    except Exception as exc:
        logger.warning(
            "blacklist_load_failed",
            extra={
                "event": "blacklist_load_failed",
                "error": str(exc),
            },
        )
    return {}


def _flush_to_disk(store: dict[str, float]) -> None:
    """Persist revoked tokens in production; never write during tests."""
    if os.environ.get("TESTING") == "1":
        return

    try:
        _PERSIST_PATH.parent.mkdir(parents=True, exist_ok=True)
        now = time.time()
        valid = {h: exp for h, exp in store.items() if exp > now}
        _PERSIST_PATH.write_text(
            json.dumps(valid),
            encoding="utf-8",
        )
    except Exception as exc:
        logger.warning(
            "blacklist_flush_failed",
            extra={
                "event": "blacklist_flush_failed",
                "error": str(exc),
            },
        )


class TokenBlacklist:
    """
    Thread-safe JWT revocation store with file-backed persistence.
    Entries auto-expire when the JWT's natural exp passes — zero memory leak.
    Revocations survive server restarts within the token's natural TTL.
    """

    def __init__(self):
        # { token_hash: expiry_unix_ts }
        self._store: dict[str, float] = _load_persisted()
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
            _flush_to_disk(self._store)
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
                _flush_to_disk(self._store)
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
