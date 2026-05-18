# 🚀 SHESH9094 — PERFORMANCE REPORT

Generated: 2026-05-14 | Auditor: Performance Engineer

---

## EXECUTIVE SUMMARY

| Layer | Performance Rating | Notes |
|-------|-------------------|-------|
| Backend API (FastAPI) | 🟡 Adequate | Async ORM; cold starts on free-tier hosts |
| Database (Supabase) | 🟡 Adequate | Missing FTS indexes; ILIKE is expensive |
| Frontend Bundle | 🟠 Concern | React 19 + Three.js = large initial bundle |
| Caching Layer | 🔴 Missing | Redis not configured; no response caching |
| AI Response Times | 🟠 Concern | Groq/Gemini latency 1-5s; no streaming |
| Live News (RSS) | 🟡 Adequate | feedparser is synchronous (blocking) |

---

## BACKEND PERFORMANCE

### FastAPI + SQLAlchemy Async

**Strength:** Full async stack (asyncpg + SQLAlchemy 2.0 async) means high concurrency without blocking.

**Bottlenecks Identified:**

1. **RSS Feed Fetching (Synchronous I/O in Async Context)**
   - `live_news_service.py` uses feedparser which is synchronous
   - In async FastAPI, synchronous I/O blocks the event loop
   - At 200 concurrent users, this becomes a bottleneck

   ```python
   # RISK: feedparser.parse() is synchronous — blocks event loop
   feed = feedparser.parse(url)  # ~500ms-2s per feed
   ```

   **Fix:** Wrap in `asyncio.get_event_loop().run_in_executor(None, feedparser.parse, url)`

2. **No Response Caching**
   - `/news/live` fetches fresh RSS on every request
   - `/news/today-special` recalculates on every request
   - Redis is configured but `REDIS_URL` is not set → caching disabled
   - **Impact:** Each of 200 concurrent users triggers full RSS fetch
   - **Fix:** Cache `/news/live` response in Redis for 60 seconds; `/news/today-special` for 1 hour

3. **Database Query Optimization**
   - ILIKE search on `content_text` (TEXT field) is a full table scan
   - Article feed `ORDER BY published_at DESC` works with existing index
   - Admin user list `ORDER BY is_super_admin DESC, created_at DESC` — composite index missing

4. **AI Processing (Groq/Gemini)**
   - Synchronous AI calls in async endpoints add 1-5 seconds latency
   - No streaming response for AI endpoints
   - No response caching for identical summaries

### Estimated Performance Under Load (Based on Code Analysis)

| Concurrent Users | Expected P95 Response | Bottleneck |
|-----------------|----------------------|-----------|
| 1-10 | < 200ms | None |
| 10-50 | 200-500ms | RSS fetch |
| 50-200 | 500ms-2s | RSS sync I/O, no cache |
| 200-500 | 2-5s | Event loop blocking, DB pressure |
| 500+ | Timeout risk | Pool exhaustion (max 15 connections) |

**Target from docs:** `< 500ms P95 at 200 concurrent users`
**Estimated Reality:** `1-2s P95 at 200 concurrent users` (without caching + RSS async fix)

---

## FRONTEND PERFORMANCE

### Bundle Size Analysis (package.json Dependencies)

| Dependency | Estimated Size | Risk |
|-----------|---------------|------|
| React 19 + React DOM | ~45KB gzipped | ✅ Fine |
| React Router DOM v7 | ~25KB gzipped | ✅ Fine |
| Redux Toolkit + react-redux | ~20KB gzipped | ✅ Fine |
| Framer Motion v12 | ~60KB gzipped | ⚠️ Large |
| Three.js + react-force-graph-3d | ~250KB gzipped | 🔴 Very Large |
| Recharts | ~80KB gzipped | ⚠️ Large |
| Lucide React | ~15KB (tree-shaken) | ✅ Fine |
| Axios | ~15KB | ✅ Fine |
| **Total Estimated** | **~510KB gzipped** | 🟠 Large |

**Target from docs:** Lighthouse Performance 95+
**Risk:** Three.js + react-force-graph-3d should be lazy-loaded only on the knowledge graph page.

### Code Splitting Assessment

✅ **Good:** All page components are `lazy()` loaded — proper route-based code splitting
⚠️ **Issue:** Three.js (250KB) is imported at module level in App.tsx → included in initial bundle if knowledge graph component is eagerly imported anywhere

### Key Performance Metrics (Estimated)

| Metric | Target | Estimated Actual | Risk |
|--------|--------|-----------------|------|
| FCP (First Contentful Paint) | < 1.5s | 1-1.8s | 🟡 |
| LCP (Largest Contentful Paint) | < 2.5s | 2-3s | 🟡 |
| TTI (Time to Interactive) | < 3s | 2.5-3.5s | 🟡 |
| TBT (Total Blocking Time) | < 200ms | 300-500ms | 🟠 |
| CLS (Cumulative Layout Shift) | < 0.1 | Unknown | ⚠️ |
| JS Bundle Initial | < 200KB | ~250KB gzipped | 🟡 |

---

## MEMORY LEAK RISKS

### Backend

1. **In-Memory Rate Limiter (`_rate_limit_store`):**

   ```python
   _rate_limit_store: dict = defaultdict(list)
   ```

   This dict grows unbounded — each unique IP generates a new key. Over 7 days with thousands of unique IPs, this could consume significant memory.
   **Fix:** Use Redis or implement periodic cleanup of old entries.

2. **RSS Feed Accumulation:**
   `live_news_service.py` at 37KB suggests a large dataset of RSS feeds. If articles are accumulated in memory without pagination, this is a memory concern.

### Frontend

1. **React Query Cache:** Default cache time is 5 minutes. With 200 pages × many queries, the in-memory cache can grow. Default `gcTime: 5*60*1000` should be fine.
2. **Three.js Scene Graph:** If the 3D knowledge graph isn't properly disposed on unmount, WebGL contexts can leak.

---

## CACHING RECOMMENDATIONS

### Short-Term (High Impact)

```python
# 1. Cache live news feed — 60 seconds in Redis
@router.get("/news/live")
async def get_live_news(...):
    if REDIS_URL:
        cache_key = f"live_news:{country}:{category}"
        cached = await redis.get(cache_key)
        if cached:
            return json.loads(cached)
    
    articles = await fetch_live_news(...)
    
    if REDIS_URL:
        await redis.setex(cache_key, 60, json.dumps(articles))
    return articles

# 2. Cache today-special — 1 hour
# 3. Cache AI summaries — 24 hours (already planned in docs)
```

### Architecture Fix: RSS Async Wrapper

```python
import asyncio
loop = asyncio.get_event_loop()
feed = await loop.run_in_executor(None, feedparser.parse, url)
```

---

## LOAD TESTING SIMULATION (THEORETICAL)

**Based on code analysis for GTU evaluation scenario (200 concurrent users):**

### Scenario 1: 200 users loading dashboard simultaneously

- Each user → GET /news/live (RSS fetch, no cache)
- 200 × feedparser.parse() calls × ~1s each
- 200 concurrent synchronous feedparser calls = event loop blocking
- **Estimated: 3-5s response time, potential timeouts**

### Scenario 2: 200 users reading articles (cached)

- Each user → GET /news/article/{id} from DB
- SQLAlchemy async → pool of 15 connections serves 200 concurrent
- **Estimated: <500ms (within target)**

### Scenario 3: 50 users requesting AI summaries

- 50 × POST /ai/summarize → Groq/Gemini API calls
- Each takes 1-5s; no parallelism at request level
- **Estimated: 3-5s P95, Groq API rate limits may trigger**

---

## PERFORMANCE FIXES PRIORITY

| Priority | Fix | Impact |
|----------|-----|--------|
| 🔴 P1 | Wrap feedparser in executor (async fix) | Eliminates event loop blocking |
| 🔴 P1 | Enable Redis caching for /news/live (60s TTL) | 90% reduction in RSS calls |
| 🟠 P2 | Add FTS index for article search | Eliminates full table scans |
| 🟠 P2 | Lazy-load Three.js only on /knowledge graph | Reduces initial bundle ~50% |
| 🟡 P3 | Rate-limit AI endpoints | Prevents Groq API exhaustion |
| 🟡 P3 | Add in-memory rate limiter cleanup | Prevents memory leak |
| 🟡 P3 | Stream AI responses (SSE) | Improves perceived latency |

*End of PERFORMANCE_REPORT.md*
