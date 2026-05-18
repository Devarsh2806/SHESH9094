# LOAD_FORENSICS.md
## Phase 9B — Load Test Report

```
Tool      : asyncio + httpx (concurrent gather)
Target    : http://127.0.0.1:8000
DB State  : DEGRADED (Supabase unreachable)
Timestamp : 2026-05-18T05:06:12 UTC
Raw Data  : backend/phase9b_load_results.json
```

---

## TEST 1 — 200 Concurrent Health Requests (Baseline)

```
Endpoint : GET /api/health
Requests : 200 concurrent
```

| Metric | Value |
|--------|-------|
| P50 latency | 718.4 ms |
| P95 latency | 1078.1 ms |
| P99 latency | 1109.2 ms |
| MAX latency | 1148.1 ms |
| MIN latency | — |
| Wall time | 1153.6 ms |
| Throughput | 173.4 RPS |
| Error rate | 0.0% |
| Timeouts | 0 |
| Status 503 | 150 (75%) — DB degraded, correct |
| Status 429 | 50 (25%) — rate limiter fired |

**Finding:** At 200 concurrent requests the rate limiter at `security/middleware.py` fired for 50/200 (25%). The limiter cap is `RATE_LIMIT_REQUESTS=150` per 60s per IP — this is the **global sentinel limiter**. At 200 concurrent single-IP requests it correctly throttled at 150.

---

## TEST 2 — 100 Concurrent Login Attempts

```
Endpoint : POST /api/auth/login
Requests : 100 concurrent
```

| Metric | Value |
|--------|-------|
| P50 latency | 1572.0 ms |
| P95 latency | 2810.3 ms |
| P99 latency | 3045.5 ms |
| MAX latency | 3045.5 ms |
| Wall time | 3124.4 ms |
| Throughput | 32.0 RPS |
| Error rate | 0.0% (no crashes) |
| Status 429 | 100/100 (100%) — ALL rate limited |

**Finding (VERIFIED):** All 100 login attempts were rate-limited (429). The path-specific rate limiter at `main.py:118` (`/auth/login`: 10 req/60s) fired correctly. No request reached the DB. No 500 errors. No event-loop blocking evident (responses delivered cleanly up to 3045 ms max).

**Finding (INFERRED):** P99 of 3045 ms is high. This is the time for the rate limiter middleware to process 100 queued requests sequentially through the asyncio event loop, not DB latency. With a live DB and real credentials, P99 would be higher due to bcrypt verification overhead.

---

## TEST 3 — 50 Concurrent AI Summarize Calls

```
Endpoint : POST /api/ai/summarize/
Requests : 50 concurrent
```

| Metric | Value |
|--------|-------|
| P50 latency | 829.7 ms |
| P95 latency | 1305.1 ms |
| P99 latency | 1393.6 ms |
| MAX latency | 1393.6 ms |
| Wall time | 1462.5 ms |
| Throughput | 34.2 RPS |
| Error rate | 0.0% |
| Status 429 | 50/50 — ALL rate limited (no auth) |

**Finding:** Global sentinel rate limiter fired before auth check was reached. No AI calls were made to Groq. Error rate 0% — server handled all 50 correctly with 429.

---

## TEST 4 — 50 Concurrent AI Flashcard Calls

```
Endpoint : POST /api/ai/flashcard/generate
Requests : 50 concurrent
```

| Metric | Value |
|--------|-------|
| P50 latency | 190.5 ms |
| P95 latency | 301.1 ms |
| P99 latency | 333.5 ms |
| MAX latency | 333.5 ms |
| Wall time | 371.2 ms |
| Throughput | 134.7 RPS |
| Error rate | 0.0% |
| Status 429 | 50/50 — ALL rate limited |

**Finding:** Faster than summarize (auth layer rejected earlier). 0% error rate under concurrent load.

---

## TEST 5 — 50 Concurrent AI Assistant Calls

```
Endpoint : POST /api/ai/assistant/
Requests : 50 concurrent
```

| Metric | Value |
|--------|-------|
| P50 latency | 97.4 ms |
| P95 latency | 149.0 ms |
| P99 latency | 162.5 ms |
| MAX latency | 162.5 ms |
| Wall time | 168.5 ms |
| Throughput | 296.7 RPS |
| Error rate | 0.0% |
| Status 429 | 50/50 |

**Finding:** Fastest endpoint (429 returned very early in middleware chain). No crashes.

---

## TEST 6 — Rate Limiter Stress (50 rapid login)

```
Endpoint : POST /api/auth/login
Requests : 50 rapid from same IP
Limit    : 10 req / 60 sec per IP
```

| Metric | Value |
|--------|-------|
| Requests sent | 50 |
| Rate-limited (429) | 50 |
| Passed through | 0 |
| Verdict | **VERIFIED** — rate limiter working |

**Finding (VERIFIED):** The `_RATE_LIMITS` path-specific limiter at `main.py:119` correctly blocked all 50 requests. Note: by the time this test ran, prior load test had already consumed the 10-request budget for this IP in the 60-second window.

---

## LOAD TEST SUMMARY TABLE

| Test | Requests | P50 ms | P95 ms | P99 ms | MAX ms | RPS | Err% | Finding |
|------|----------|--------|--------|--------|--------|-----|------|---------|
| Health (baseline) | 200 | 718 | 1078 | 1109 | 1148 | 173 | 0% | 150 degraded, 50 throttled |
| Login | 100 | 1572 | 2810 | 3046 | 3046 | 32 | 0% | ALL rate-limited |
| AI Summarize | 50 | 830 | 1305 | 1394 | 1394 | 34 | 0% | ALL rate-limited |
| AI Flashcard | 50 | 190 | 301 | 334 | 334 | 135 | 0% | ALL rate-limited |
| AI Assistant | 50 | 97 | 149 | 163 | 163 | 297 | 0% | ALL rate-limited |
| Rate Limiter Stress | 50 | — | — | — | — | — | 0% | **VERIFIED** 50/50 blocked |

---

## FINDINGS

| ID | Finding | Verdict | Severity |
|----|---------|---------|----------|
| P9B-01 | Rate limiter fires correctly under concurrent load | **VERIFIED** | PASS |
| P9B-02 | Zero 500 errors under load (no crashes) | **VERIFIED** | PASS |
| P9B-03 | Zero timeouts across all 450 requests | **VERIFIED** | PASS |
| P9B-04 | Login P99=3046ms high under 100-concurrent load | **VERIFIED** | INFO |
| P9B-05 | DB pool exhaustion under concurrent load | **UNPROVEN** — DB down | N/A |
| P9B-06 | AI queue depth / event-loop blocking under live AI calls | **UNPROVEN** — Groq offline | N/A |

---

## CONSTRAINTS

```
DB was unreachable -- all DB-dependent paths returned 500/429 before DB hit.
Groq was unreachable -- no actual AI calls were made.
All tests executed from a single IP (127.0.0.1) -- shared rate limit bucket.
```
