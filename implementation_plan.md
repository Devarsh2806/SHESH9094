# SHESH9094 — Phases 1–13 Implementation Plan

## Context & Scope Assessment

> **GTU Evaluation: April 25, 2026 (tomorrow)**
> The Phase 2 roadmap explicitly begins AFTER GTU submission.
> This plan implements what meaningfully upgrades the platform TODAY without destabilizing what already works.

---

## What's Already Done ✅

| Area | Status |
|------|--------|
| Backend folder structure `api/core/models/services/workers` | ✅ Exists |
| JWT auth + bcrypt + rate limiting | ✅ Done |
| Super admin system (`devmontu.43@gmail.com`) | ✅ Done |
| Admin API (7 routes, guarded) | ✅ Done |
| RSS news fetching — multi-country, real feeds | ✅ `live_news_service.py` |
| AI analysis via Groq API | ✅ `ai_service.py` |
| Intelligence engine (bias/credibility/UPSC) | ✅ Heuristic |
| Global exception handling + CORS + rate limits | ✅ Done |
| Frontend modular structure | ✅ Exists |

---

## What's Incomplete / Stubbed ❌

| Area | Problem |
|------|---------|
| `news_worker.py` | 16-line stub — logs only, never calls scraper |
| News pipeline | No DB persistence of fetched articles |
| AI service | Crashes when GROQ_API_KEY missing — no fallback |
| Personalization engine | Not wired |
| User interaction tracking | Not wired to API |
| GraphQL layer | Not started |
| Dashboard data | Partial in-memory fallbacks remain |
| AI Digest toggle | Frontend state not wired to API |
| In-memory TTL cache | Not implemented — every request hits RSS |
| Basic API tests | Not started |

---

## Phase Implementations

---

### PHASE 1 + 2 — Architecture + News Pipeline (P0 — Do First)

The structure exists. Wire it properly.

#### [MODIFY] `app/workers/news_worker.py`

- Call `news_pipeline.run()` every 5 minutes
- Startup via FastAPI `lifespan`

#### [NEW] `app/services/pipelines/__init__.py`

#### [NEW] `app/services/pipelines/news_pipeline.py`

- `ingest()` → call `fetch_live_news()`
- `process()` → run heuristic AI scoring
- `store()` → upsert articles to DB by URL hash

#### [MODIFY] `app/main.py`

- Add `lifespan` to auto-start background worker

---

### PHASE 3 — AI Intelligence Engine Hardening (P0)

#### [MODIFY] `app/services/intelligence_engine.py`

- `generate_3_bullet_summary(text)` — keyword extraction
- `classify_sentiment(text)` → `bullish | bearish | neutral`
- Pure heuristic, no external deps

#### [MODIFY] `app/services/ai_service.py`

- Safe fallback: when Groq unavailable → return heuristic result
- Never crash on missing API key

---

### PHASE 4 — GraphQL (P3 — Post-GTU Unless Confirmed)

> [!IMPORTANT]
> **Requires user confirmation.** Needs `pip install strawberry-graphql`. Complex to add before tomorrow.

#### [NEW] `app/api/graphql/schema.py`

- Types: `NewsArticle`, `UserProfile`
- Queries: `newsFeed`, `personalizedFeed`
- Route: `POST /api/graphql`

---

### PHASE 5 — Personalization Engine (P1)

#### [NEW] `app/services/recommendation/personalization.py`

- `track_interaction(user_id, article_id, action)`
- `get_interest_scores(user_id)` → `{category: score}`
- `get_personalized_feed(user_id, limit)` → sorted articles

#### [MODIFY] `app/api/news/routes.py`

- `POST /api/interactions` — log user actions
- `GET /api/feed/personalized` — personalized articles

---

### PHASE 6 + 7 — Frontend Intelligence (P1)

#### [NEW] `src/hooks/useNewsCache.ts`

- `localStorage` caching with 5-minute TTL

#### [MODIFY] `src/pages/dashboard/Dashboard.tsx`

- Wire AI Digest 3min/10min toggle to `?level=quick|deep`
- Wire trending to sorted live articles
- Remove remaining static placeholders

---

### PHASE 8 — Admin Audit Logs (P2)

#### [NEW] `app/models/audit_log.py`

- `AuditLog(id, admin_id, action, target_type, target_id, metadata, created_at)`

#### [MODIFY] `app/api/admin/routes.py`

- `GET /api/admin/audit-logs`
- Log all admin actions automatically via dependency

---

### PHASE 9 — Security (Already Done ✅)

All items verified in previous sessions. No changes needed.

---

### PHASE 10 — Performance Cache (P2)

#### [NEW] `app/services/cache.py`

- In-memory TTL cache for news feed
- 2-minute TTL — prevents RSS hammering on every `/api/news`

---

### PHASE 11 — Theming (P3)

#### [MODIFY] `src/index.css`

- `@media (prefers-contrast: more)` overrides
- CSS custom property for sentiment-based color shift

---

### PHASE 12 — Tests (P2)

#### [NEW] `backend/tests/test_news_pipeline.py`

#### [NEW] `backend/tests/test_auth_flow.py`

---

### PHASE 13 — Final Integration (After all above)

- End-to-end: register → login → dashboard → real news
- `npm run build` exit 0
- Zero console errors

---

## Open Questions Before Execution

> [!IMPORTANT]
> **Please confirm before I start:**
>
> 1. **GraphQL (Phase 4):** Skip for GTU (add to Phase 2 post-launch)?
> 2. **HuggingFace transformers:** 500MB+ download. Use Groq + heuristic fallback instead?
> 3. **FAISS vector storage:** Skip for GTU (no Redis server running locally)?
> 4. **Celery/Redis:** Skip — keep FastAPI BackgroundTasks which already works?

> [!WARNING]
> Installing HuggingFace `transformers` + FAISS will take 10–30 mins and 2GB disk.
> The roadmap document itself says Phase 2 begins **after April 25, 2026**.

---

## Recommended Execution Order (For Tomorrow's GTU Evaluation)

| # | Phase | Impact | Time |
|---|-------|--------|------|
| 1 | P1+P2: Wire news pipeline worker | Dashboard gets real DB-persisted articles | ~30min |
| 2 | P3: AI engine fallback | No more crashes | ~15min |
| 3 | P10: In-memory cache | Prevents RSS hammering | ~10min |
| 4 | P5: Personalization (basic) | Platform feels intelligent | ~30min |
| 5 | P7: Dashboard data wiring | Remove all static data | ~20min |
| 6 | P12: Basic tests | Proves quality | ~20min |
| 7 | P8: Audit logs | Admin completeness | ~20min |
| Later | P4 GraphQL | Phase 2 post-GTU | — |
| Later | P4 FAISS/transformers | Phase 2 post-GTU | — |
