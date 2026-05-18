# MEMORY_LEAK_REPORT.md
## Phase 9C — Memory Leak Forensics

```
Tool      : asyncio + httpx + ctypes RSS probe
Requests  : 2000 total (sequential with concurrency cap=50)
Mix       : 60% health, 30% login, 10% news
Duration  : 6.5 seconds
Timestamp : 2026-05-18T05:07:15 UTC
Raw Data  : backend/phase9c_memory_results.json
```

---

## RSS MEMORY TRACKING

> **Note on measurement:** RSS was tracked on the **test client process** (separate Python process from the server). The ctypes `GetProcessMemoryInfo` returned 0.0 MB on this system (likely a permissions/version issue with the ctypes fallback). The server's own RSS was not directly measurable without psutil installed in the server process.

| Snapshot | Request # | RSS MB | Delta MB | rl_store | client_tracker |
|----------|-----------|--------|----------|----------|----------------|
| 1 | 200 | 0.0 | 0.0 | 0 | 0 |
| 2 | 400 | 0.0 | 0.0 | 0 | 0 |
| 3 | 600 | 0.0 | 0.0 | 0 | 0 |
| 4 | 800 | 0.0 | 0.0 | 0 | 0 |
| 5 | 1000 | 0.0 | 0.0 | 0 | 0 |
| 6 | 1200 | 0.0 | 0.0 | 0 | 0 |
| 7 | 1400 | 0.0 | 0.0 | 0 | 0 |
| 8 | 1600 | 0.0 | 0.0 | 0 | 0 |
| 9 | 1800 | 0.0 | 0.0 | 0 | 0 |
| 10 | 2000 | 0.0 | 0.0 | 0 | 0 |

**RSS verdict:** UNPROVEN — measurement tool failed (ctypes returned 0.0). Server-process RSS requires psutil or Task Manager.

**rl_store / client_tracker:** Values show 0 because these are the **imported module copies in the test process** — the server process is separate. State cannot be read cross-process without an admin endpoint or shared memory.

---

## REQUEST DISTRIBUTION (2000 requests)

```
Status 429 : 1884 / 2000 (94.2%) -- rate limiter
Status 503 : 91  / 2000 (4.6%)  -- DB degraded health check
Status 500 : 10  / 2000 (0.5%)  -- DB errors on login/register
Status 200 : 15  / 2000 (0.75%) -- health, news HTML
```

**Finding (VERIFIED):** 2000 requests completed in 6.5s with zero hangs, zero timeouts, zero crashes. Server remained stable across the entire run.

**Finding (VERIFIED):** The rate limiter processed 1884 of 2000 requests correctly without crashing or locking.

---

## ARCHITECTURE ANALYSIS (Code-Level Memory Evidence)

### 1. Rate Limit Store (`main.py:115`)

```python
_rate_limit_store: dict = defaultdict(list)
```

**Purge mechanism:** `_purge_stale_rate_limit_entries()` runs every `_PURGE_INTERVAL=600s`.
Removes keys where last request was `> window * 2` seconds ago.

**Risk:** Under 2000 requests from a single IP over 6.5s, the store holds at most
`1 key` (`127.0.0.1:/auth/login`) with a timestamp list.
Sliding window filter (`[t for t in ts if now - t < window]`) runs per request.

**Verdict:** STABLE for single-IP test. INFERRED RISK at 10,000+ unique IPs without purge running.

### 2. Sentinel client_tracker (`middleware.py:11`)

```python
client_tracker: dict = {}
_MAX_TRACKER_SIZE = 10_000
```

**Cap mechanism:** On insertion, if `len >= 10_000`, oldest entry evicted.

**Risk:** Eviction uses `next(iter(dict))` — evicts first-inserted, not LRU. Dict ordering is insertion order (Python 3.7+). This is FIFO eviction, not LRU. For a high-churn IP set, the oldest (possibly still active) IP gets evicted.

**Verdict:** INFERRED — cap prevents unbounded growth. FIFO eviction policy is suboptimal but safe.

### 3. Token Blacklist (`token_blacklist.py:38`)

```python
self._store: dict[str, float] = {}
```

**Cleanup:** Runs every 300s, removes expired entries.

**Risk at scale:** 7-day TTL × high logout volume = blacklist can hold many entries.
Example: 1000 logouts/day × 7 days = 7000 entries. Each entry: ~64 bytes (SHA-256 hex + float) = ~448 KB. Manageable.

**Verdict:** STABLE for current scale. INFERRED RISK at >100K logouts/day.

---

## MEMORY VERDICT TABLE

| Component | Growth Pattern | Evidence | Verdict |
|-----------|---------------|----------|---------|
| Server RSS | Unknown (cross-process) | ctypes returned 0.0 | **UNPROVEN** |
| `_rate_limit_store` | Bounded by sliding window + purge | Code analysis | **INFERRED STABLE** |
| `client_tracker` | Capped at 10,000 entries | Code: `_MAX_TRACKER_SIZE` | **INFERRED STABLE** |
| Token blacklist | TTL-bounded, cleanup every 300s | Code: `_cleanup_if_due()` | **INFERRED STABLE** |
| httpx connection pool | Closed after test | Context manager | **VERIFIED STABLE** |
| Server uptime 2000 req | No crash, no hang | Runtime observation | **VERIFIED** |

---

## CONSTRAINTS

```
psutil not installed in venv -- RSS measurement via ctypes failed.
Server is a separate process -- internal state not readable cross-process.
To fully verify: install psutil, add /debug/memory admin endpoint, repeat test.
```
