"""
PHASE 9B -- LOAD TEST
=====================
Concurrent load test against http://127.0.0.1:8000
No k6/Locust required -- pure asyncio + httpx.

Auth targets  : 100 concurrent login attempts
AI targets    : 50 concurrent summarize, 50 flashcard, 50 assistant
Metrics       : P50, P95, P99, max latency, error rate, timeouts

All output ASCII-safe.
"""

import asyncio
import json
import time
import sys
from datetime import datetime

import httpx

BASE = "http://127.0.0.1:8000"

# ---------------------------------------------------------------
def percentile(sorted_vals, pct):
    if not sorted_vals:
        return 0.0
    idx = int(len(sorted_vals) * pct / 100)
    idx = min(idx, len(sorted_vals) - 1)
    return round(sorted_vals[idx], 2)

def stats(latencies_ms, label):
    if not latencies_ms:
        return {"label": label, "count": 0, "note": "no data"}
    s = sorted(latencies_ms)
    return {
        "label"   : label,
        "count"   : len(s),
        "p50_ms"  : percentile(s, 50),
        "p95_ms"  : percentile(s, 95),
        "p99_ms"  : percentile(s, 99),
        "max_ms"  : round(max(s), 2),
        "min_ms"  : round(min(s), 2),
        "mean_ms" : round(sum(s) / len(s), 2),
    }

def separator(title):
    print("\n" + "="*62)
    print("  %s" % title)
    print("="*62)

# ---------------------------------------------------------------
async def single_request(client, method, url, label, **kwargs):
    t0 = time.perf_counter()
    status = 0
    err = None
    try:
        if method == "GET":
            r = await client.get(url, **kwargs)
        elif method == "POST":
            r = await client.post(url, **kwargs)
        else:
            r = await client.request(method, url, **kwargs)
        status = r.status_code
    except httpx.TimeoutException:
        err = "TIMEOUT"
        status = 0
    except httpx.ConnectError:
        err = "CONNECT_ERROR"
        status = 0
    except Exception as e:
        err = str(e)[:80]
        status = 0
    latency_ms = (time.perf_counter() - t0) * 1000
    return {"label": label, "status": status, "latency_ms": latency_ms, "err": err}


async def run_concurrent(tasks):
    return await asyncio.gather(*tasks, return_exceptions=True)


# ---------------------------------------------------------------
# TEST 1 -- 100 concurrent login attempts
# ---------------------------------------------------------------
async def load_test_auth(client):
    separator("LOAD TEST 1 -- 100 Concurrent LOGIN Attempts")
    N = 100
    print("  Spawning %d concurrent POST /api/auth/login ..." % N)

    tasks = [
        single_request(
            client, "POST",
            "%s/api/auth/login" % BASE,
            label="login_%d" % i,
            data={"username": "devmontu.43@gmail.com", "password": "testpass"},
            timeout=15.0,
        )
        for i in range(N)
    ]

    t_wall_start = time.perf_counter()
    results = await run_concurrent(tasks)
    t_wall_end = time.perf_counter()
    wall_ms = round((t_wall_end - t_wall_start) * 1000, 1)

    # Aggregate
    latencies, status_counts, errors, timeouts = [], {}, [], 0
    for r in results:
        if isinstance(r, Exception):
            errors.append(str(r)[:80])
            continue
        latencies.append(r["latency_ms"])
        sc = str(r["status"])
        status_counts[sc] = status_counts.get(sc, 0) + 1
        if r["err"] == "TIMEOUT":
            timeouts += 1
        elif r["err"]:
            errors.append(r["err"])

    s = stats(latencies, "login_load")
    s["wall_time_ms"]   = wall_ms
    s["status_counts"]  = status_counts
    s["timeouts"]       = timeouts
    s["errors"]         = errors[:5]
    s["error_rate_pct"] = round((len(errors) + timeouts) / N * 100, 1)
    s["rps"]            = round(N / (wall_ms / 1000), 1) if wall_ms > 0 else 0

    print("  Status codes  : %s" % status_counts)
    print("  P50 / P95 / P99 / MAX : %s / %s / %s / %s ms" % (
        s["p50_ms"], s["p95_ms"], s["p99_ms"], s["max_ms"]))
    print("  Wall time     : %s ms   RPS: %s" % (wall_ms, s["rps"]))
    print("  Timeouts      : %d    Error rate: %s%%" % (timeouts, s["error_rate_pct"]))
    return s


# ---------------------------------------------------------------
# TEST 2 -- 50 concurrent AI summarize calls
# ---------------------------------------------------------------
async def load_test_ai_summarize(client):
    separator("LOAD TEST 2 -- 50 Concurrent AI SUMMARIZE Calls")
    N = 50
    print("  Spawning %d concurrent POST /api/ai/summarize/ ..." % N)

    tasks = [
        single_request(
            client, "POST",
            "%s/api/ai/summarize/" % BASE,
            label="summarize_%d" % i,
            json={"article_id": 1, "detail_level": "basic"},
            timeout=30.0,
        )
        for i in range(N)
    ]

    t_wall_start = time.perf_counter()
    results = await run_concurrent(tasks)
    t_wall_end = time.perf_counter()
    wall_ms = round((t_wall_end - t_wall_start) * 1000, 1)

    latencies, status_counts, errors, timeouts = [], {}, [], 0
    for r in results:
        if isinstance(r, Exception):
            errors.append(str(r)[:80])
            continue
        latencies.append(r["latency_ms"])
        sc = str(r["status"])
        status_counts[sc] = status_counts.get(sc, 0) + 1
        if r["err"] == "TIMEOUT":
            timeouts += 1
        elif r["err"]:
            errors.append(r["err"])

    s = stats(latencies, "ai_summarize_load")
    s["wall_time_ms"]   = wall_ms
    s["status_counts"]  = status_counts
    s["timeouts"]       = timeouts
    s["errors"]         = errors[:5]
    s["error_rate_pct"] = round((len(errors) + timeouts) / N * 100, 1)
    s["rps"]            = round(N / (wall_ms / 1000), 1) if wall_ms > 0 else 0

    print("  Status codes  : %s" % status_counts)
    print("  P50 / P95 / P99 / MAX : %s / %s / %s / %s ms" % (
        s["p50_ms"], s["p95_ms"], s["p99_ms"], s["max_ms"]))
    print("  Wall time     : %s ms   RPS: %s" % (wall_ms, s["rps"]))
    print("  Timeouts      : %d    Error rate: %s%%" % (timeouts, s["error_rate_pct"]))
    return s


# ---------------------------------------------------------------
# TEST 3 -- 50 concurrent AI flashcard calls
# ---------------------------------------------------------------
async def load_test_ai_flashcard(client):
    separator("LOAD TEST 3 -- 50 Concurrent AI FLASHCARD Calls")
    N = 50
    print("  Spawning %d concurrent POST /api/ai/flashcard/generate ..." % N)

    tasks = [
        single_request(
            client, "POST",
            "%s/api/ai/flashcard/generate" % BASE,
            label="flashcard_%d" % i,
            json={"article_id": 1, "count": 3},
            timeout=30.0,
        )
        for i in range(N)
    ]

    t_wall_start = time.perf_counter()
    results = await run_concurrent(tasks)
    t_wall_end = time.perf_counter()
    wall_ms = round((t_wall_end - t_wall_start) * 1000, 1)

    latencies, status_counts, errors, timeouts = [], {}, [], 0
    for r in results:
        if isinstance(r, Exception):
            errors.append(str(r)[:80])
            continue
        latencies.append(r["latency_ms"])
        sc = str(r["status"])
        status_counts[sc] = status_counts.get(sc, 0) + 1
        if r["err"] == "TIMEOUT":
            timeouts += 1
        elif r["err"]:
            errors.append(r["err"])

    s = stats(latencies, "ai_flashcard_load")
    s["wall_time_ms"]   = wall_ms
    s["status_counts"]  = status_counts
    s["timeouts"]       = timeouts
    s["errors"]         = errors[:5]
    s["error_rate_pct"] = round((len(errors) + timeouts) / N * 100, 1)
    s["rps"]            = round(N / (wall_ms / 1000), 1) if wall_ms > 0 else 0

    print("  Status codes  : %s" % status_counts)
    print("  P50 / P95 / P99 / MAX : %s / %s / %s / %s ms" % (
        s["p50_ms"], s["p95_ms"], s["p99_ms"], s["max_ms"]))
    print("  Wall time     : %s ms   RPS: %s" % (wall_ms, s["rps"]))
    print("  Timeouts      : %d    Error rate: %s%%" % (timeouts, s["error_rate_pct"]))
    return s


# ---------------------------------------------------------------
# TEST 4 -- 50 concurrent assistant calls
# ---------------------------------------------------------------
async def load_test_ai_assistant(client):
    separator("LOAD TEST 4 -- 50 Concurrent AI ASSISTANT Calls")
    N = 50
    print("  Spawning %d concurrent POST /api/ai/assistant/ ..." % N)

    tasks = [
        single_request(
            client, "POST",
            "%s/api/ai/assistant/" % BASE,
            label="assistant_%d" % i,
            json={"message": "What is the capital of India?", "context": ""},
            timeout=30.0,
        )
        for i in range(N)
    ]

    t_wall_start = time.perf_counter()
    results = await run_concurrent(tasks)
    t_wall_end = time.perf_counter()
    wall_ms = round((t_wall_end - t_wall_start) * 1000, 1)

    latencies, status_counts, errors, timeouts = [], {}, [], 0
    for r in results:
        if isinstance(r, Exception):
            errors.append(str(r)[:80])
            continue
        latencies.append(r["latency_ms"])
        sc = str(r["status"])
        status_counts[sc] = status_counts.get(sc, 0) + 1
        if r["err"] == "TIMEOUT":
            timeouts += 1
        elif r["err"]:
            errors.append(r["err"])

    s = stats(latencies, "ai_assistant_load")
    s["wall_time_ms"]   = wall_ms
    s["status_counts"]  = status_counts
    s["timeouts"]       = timeouts
    s["errors"]         = errors[:5]
    s["error_rate_pct"] = round((len(errors) + timeouts) / N * 100, 1)
    s["rps"]            = round(N / (wall_ms / 1000), 1) if wall_ms > 0 else 0

    print("  Status codes  : %s" % status_counts)
    print("  P50 / P95 / P99 / MAX : %s / %s / %s / %s ms" % (
        s["p50_ms"], s["p95_ms"], s["p99_ms"], s["max_ms"]))
    print("  Wall time     : %s ms   RPS: %s" % (wall_ms, s["rps"]))
    print("  Timeouts      : %d    Error rate: %s%%" % (timeouts, s["error_rate_pct"]))
    return s


# ---------------------------------------------------------------
# TEST 5 -- 200 concurrent health/static calls (baseline)
# ---------------------------------------------------------------
async def load_test_baseline(client):
    separator("LOAD TEST 5 -- 200 Concurrent HEALTH (baseline/no-DB)")
    N = 200
    print("  Spawning %d concurrent GET /api/health ..." % N)

    tasks = [
        single_request(
            client, "GET",
            "%s/api/health" % BASE,
            label="health_%d" % i,
            timeout=10.0,
        )
        for i in range(N)
    ]

    t_wall_start = time.perf_counter()
    results = await run_concurrent(tasks)
    t_wall_end = time.perf_counter()
    wall_ms = round((t_wall_end - t_wall_start) * 1000, 1)

    latencies, status_counts, errors, timeouts = [], {}, [], 0
    for r in results:
        if isinstance(r, Exception):
            errors.append(str(r)[:80])
            continue
        latencies.append(r["latency_ms"])
        sc = str(r["status"])
        status_counts[sc] = status_counts.get(sc, 0) + 1
        if r["err"] == "TIMEOUT":
            timeouts += 1
        elif r["err"]:
            errors.append(r["err"])

    s = stats(latencies, "health_baseline")
    s["wall_time_ms"]   = wall_ms
    s["status_counts"]  = status_counts
    s["timeouts"]       = timeouts
    s["errors"]         = errors[:5]
    s["error_rate_pct"] = round((len(errors) + timeouts) / N * 100, 1)
    s["rps"]            = round(N / (wall_ms / 1000), 1) if wall_ms > 0 else 0

    print("  Status codes  : %s" % status_counts)
    print("  P50 / P95 / P99 / MAX : %s / %s / %s / %s ms" % (
        s["p50_ms"], s["p95_ms"], s["p99_ms"], s["max_ms"]))
    print("  Wall time     : %s ms   RPS: %s" % (wall_ms, s["rps"]))
    print("  Timeouts      : %d    Error rate: %s%%" % (timeouts, s["error_rate_pct"]))
    return s


# ---------------------------------------------------------------
# TEST 6 -- Rate limiter verification under load
# ---------------------------------------------------------------
async def load_test_rate_limiter(client):
    separator("LOAD TEST 6 -- Rate Limiter Stress (50 rapid login)")
    N = 50
    print("  Sending %d rapid login requests from same IP..." % N)
    print("  Rate limit: 10 req / 60 sec per IP at /auth/login")

    tasks = [
        single_request(
            client, "POST",
            "%s/api/auth/login" % BASE,
            label="rl_login_%d" % i,
            data={"username": "test@test.com", "password": "x"},
            timeout=10.0,
        )
        for i in range(N)
    ]

    results = await run_concurrent(tasks)

    status_counts = {}
    for r in results:
        if isinstance(r, Exception):
            continue
        sc = str(r["status"])
        status_counts[sc] = status_counts.get(sc, 0) + 1

    rate_limited = status_counts.get("429", 0)
    passed       = sum(v for k, v in status_counts.items() if k != "429")

    print("  Status distribution : %s" % status_counts)
    print("  Requests passed     : %d" % passed)
    print("  Rate-limited (429)  : %d" % rate_limited)

    if rate_limited > 0:
        verdict = "VERIFIED -- rate limiter triggered (%d/50 blocked)" % rate_limited
    else:
        verdict = "UNPROVEN -- no 429 observed (check TESTING env or rate limit config)"

    print("  Verdict: %s" % verdict)
    return {
        "status_counts": status_counts,
        "rate_limited_count": rate_limited,
        "passed_count": passed,
        "verdict": verdict,
    }


# ---------------------------------------------------------------
# MAIN
# ---------------------------------------------------------------
async def main():
    print("")
    print("="*62)
    print("  PHASE 9B -- LOAD FORENSICS")
    print("  Target  : http://127.0.0.1:8000")
    print("  Started : %s UTC" % datetime.utcnow().isoformat())
    print("="*62)

    # Shared client — allow enough connections
    limits = httpx.Limits(max_connections=300, max_keepalive_connections=100)
    async with httpx.AsyncClient(limits=limits, timeout=30.0) as client:
        # Quick health check first
        try:
            h = await client.get("%s/api/health" % BASE, timeout=5.0)
            print("\n  Health: HTTP %d  body=%s" % (h.status_code, h.json()))
        except Exception as e:
            print("\n  Health probe error: %s" % e)
            return

        r_baseline  = await load_test_baseline(client)
        r_auth      = await load_test_auth(client)
        r_summarize = await load_test_ai_summarize(client)
        r_flashcard = await load_test_ai_flashcard(client)
        r_assistant = await load_test_ai_assistant(client)
        r_ratelimit = await load_test_rate_limiter(client)

    all_results = {
        "baseline"   : r_baseline,
        "auth_login" : r_auth,
        "ai_summarize": r_summarize,
        "ai_flashcard": r_flashcard,
        "ai_assistant": r_assistant,
        "rate_limiter": r_ratelimit,
        "meta": {
            "target"   : BASE,
            "timestamp": datetime.utcnow().isoformat(),
            "db_state" : "DEGRADED (Supabase unreachable)",
        }
    }

    with open("phase9b_load_results.json", "w", encoding="utf-8") as f:
        json.dump(all_results, f, indent=2, default=str)

    print("\n\n" + "="*62)
    print("  LOAD TEST COMPLETE -- SUMMARY")
    print("="*62)
    for k, v in all_results.items():
        if k == "meta":
            continue
        if isinstance(v, dict) and "p50_ms" in v:
            print("  %-16s  P50=%s  P95=%s  P99=%s  MAX=%s  ERR=%s%%  RPS=%s" % (
                k, v.get("p50_ms","?"), v.get("p95_ms","?"),
                v.get("p99_ms","?"), v.get("max_ms","?"),
                v.get("error_rate_pct","?"), v.get("rps","?")))
        else:
            print("  %-16s  %s" % (k, str(v)[:80]))

    print("\n  Saved: phase9b_load_results.json")
    return all_results


if __name__ == "__main__":
    asyncio.run(main())
