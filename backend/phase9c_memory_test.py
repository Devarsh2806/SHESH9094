"""
PHASE 9C -- MEMORY LEAK FORENSICS
===================================
Run 2000 repeated requests, track RSS memory, rate-limit store size,
client_tracker size (sentinel middleware), and response pattern.

Metrics sampled every 200 requests.
All output ASCII-safe.
"""

import asyncio
import json
import time
import os
import sys
from datetime import datetime

import httpx

BASE = "http://127.0.0.1:8000"

def separator(title):
    print("\n" + "="*62)
    print("  %s" % title)
    print("="*62)


def get_rss_mb():
    """Return RSS memory in MB using psutil if available, else os fallback."""
    try:
        import psutil
        proc = psutil.Process(os.getpid())
        return round(proc.memory_info().rss / 1024 / 1024, 2)
    except ImportError:
        # Fallback: read from Windows process working set via ctypes
        try:
            import ctypes
            class PROCESS_MEMORY_COUNTERS(ctypes.Structure):
                _fields_ = [
                    ("cb", ctypes.c_ulong),
                    ("PageFaultCount", ctypes.c_ulong),
                    ("PeakWorkingSetSize", ctypes.c_size_t),
                    ("WorkingSetSize", ctypes.c_size_t),
                    ("QuotaPeakPagedPoolUsage", ctypes.c_size_t),
                    ("QuotaPagedPoolUsage", ctypes.c_size_t),
                    ("QuotaPeakNonPagedPoolUsage", ctypes.c_size_t),
                    ("QuotaNonPagedPoolUsage", ctypes.c_size_t),
                    ("PagefileUsage", ctypes.c_size_t),
                    ("PeakPagefileUsage", ctypes.c_size_t),
                ]
            pmc = PROCESS_MEMORY_COUNTERS()
            pmc.cb = ctypes.sizeof(pmc)
            ctypes.windll.psapi.GetProcessMemoryInfo(
                ctypes.windll.kernel32.GetCurrentProcess(),
                ctypes.byref(pmc),
                pmc.cb,
            )
            return round(pmc.WorkingSetSize / 1024 / 1024, 2)
        except Exception:
            return -1.0


async def single_get(client, url):
    try:
        r = await client.get(url, timeout=5.0)
        return r.status_code
    except Exception:
        return 0


async def single_post(client, url, **kwargs):
    try:
        r = await client.post(url, timeout=5.0, **kwargs)
        return r.status_code
    except Exception:
        return 0


async def main():
    print("")
    print("="*62)
    print("  PHASE 9C -- MEMORY LEAK FORENSICS")
    print("  Target  : http://127.0.0.1:8000")
    print("  Started : %s UTC" % datetime.utcnow().isoformat())
    print("="*62)

    TOTAL        = 2000
    SAMPLE_EVERY = 200
    snapshots    = []
    status_counts = {}

    # ── Import backend state trackers ──
    # Add backend path so we can read internal state
    backend_path = os.path.dirname(os.path.abspath(__file__))
    if backend_path not in sys.path:
        sys.path.insert(0, backend_path)

    # Try to import state refs (will fail if server process is separate — that's expected)
    rate_limit_store_ref   = None
    client_tracker_ref     = None
    try:
        from app.main import _rate_limit_store
        rate_limit_store_ref = _rate_limit_store
        print("  [STATE] Rate limit store imported: YES")
    except Exception as e:
        print("  [STATE] Rate limit store import: NO (%s)" % str(e)[:80])

    try:
        from app.security.middleware import client_tracker
        client_tracker_ref = client_tracker
        print("  [STATE] client_tracker imported: YES")
    except Exception as e:
        print("  [STATE] client_tracker import: NO (%s)" % str(e)[:80])

    print("\n  Starting %d requests (sampled every %d)" % (TOTAL, SAMPLE_EVERY))
    print("  Mix: 60%% health, 30%% login attempts, 10%% AI endpoints")

    async with httpx.AsyncClient(
        limits=httpx.Limits(max_connections=50, max_keepalive_connections=20),
        timeout=5.0,
    ) as client:
        rss_start = get_rss_mb()
        t_start   = time.perf_counter()

        for i in range(1, TOTAL + 1):
            # Request mix
            mod = i % 10
            if mod < 6:                        # 60% health
                sc = await single_get(client, "%s/api/health" % BASE)
            elif mod < 9:                      # 30% login
                sc = await single_post(
                    client,
                    "%s/api/auth/login" % BASE,
                    data={"username": "stress@test.com", "password": "x"},
                )
            else:                              # 10% news (SPA)
                sc = await single_get(client, "%s/api/news/" % BASE)

            sc_key = str(sc)
            status_counts[sc_key] = status_counts.get(sc_key, 0) + 1

            # Sample every SAMPLE_EVERY requests
            if i % SAMPLE_EVERY == 0:
                rss_now     = get_rss_mb()
                elapsed_s   = round(time.perf_counter() - t_start, 1)

                # Read internal state if available (same process)
                rl_store_size    = len(rate_limit_store_ref) if rate_limit_store_ref is not None else "N/A"
                ct_size          = len(client_tracker_ref)   if client_tracker_ref   is not None else "N/A"

                snap = {
                    "request_n"       : i,
                    "elapsed_s"       : elapsed_s,
                    "rss_mb"          : rss_now,
                    "rss_delta_mb"    : round(rss_now - rss_start, 2),
                    "rate_limit_store": rl_store_size,
                    "client_tracker"  : ct_size,
                }
                snapshots.append(snap)

                print("  [%4d/%d] RSS=%.1f MB (delta=%.1f MB)  rl_store=%s  ct=%s  t=%ss" % (
                    i, TOTAL,
                    rss_now,
                    rss_now - rss_start,
                    rl_store_size,
                    ct_size,
                    elapsed_s,
                ))

    rss_end   = get_rss_mb()
    total_s   = round(time.perf_counter() - t_start, 1)

    print("\n  Done. Total time: %ss" % total_s)
    print("  RSS start: %.1f MB  end: %.1f MB  net delta: %.1f MB" % (
        rss_start, rss_end, rss_end - rss_start))
    print("  Status distribution: %s" % status_counts)

    # ── Trend analysis ──
    separator("TREND ANALYSIS")
    if len(snapshots) >= 2:
        first = snapshots[0]
        last  = snapshots[-1]
        delta_rss = round(last["rss_mb"] - first["rss_mb"], 2)
        print("  RSS at request %d : %.1f MB" % (first["request_n"], first["rss_mb"]))
        print("  RSS at request %d : %.1f MB" % (last["request_n"], last["rss_mb"]))
        print("  Net RSS change    : %.2f MB over %d requests" % (delta_rss, TOTAL))

        if delta_rss > 20:
            rss_verdict = "GROWING -- possible memory leak (>20 MB growth)"
        elif delta_rss > 5:
            rss_verdict = "SLIGHT_GROWTH -- monitor in production"
        elif delta_rss < -2:
            rss_verdict = "STABLE/SHRINKING -- GC reclaimed memory"
        else:
            rss_verdict = "STABLE -- within normal variance (<5 MB)"
        print("  RSS verdict       : %s" % rss_verdict)

        # Rate limit store trend
        if isinstance(last.get("rate_limit_store"), int):
            rl_delta = last["rate_limit_store"] - first["rate_limit_store"]
            if rl_delta > 100:
                rl_verdict = "GROWING (%d entries added)" % rl_delta
            else:
                rl_verdict = "STABLE (%d entries, delta=%d)" % (last["rate_limit_store"], rl_delta)
            print("  Rate-limit store  : %s" % rl_verdict)

        # client_tracker trend
        if isinstance(last.get("client_tracker"), int):
            ct_delta = last["client_tracker"] - first["client_tracker"]
            if ct_delta > 500:
                ct_verdict = "GROWING FAST -- unbounded? (delta=%d)" % ct_delta
            else:
                ct_verdict = "STABLE (size=%d, delta=%d)" % (last["client_tracker"], ct_delta)
            print("  client_tracker    : %s" % ct_verdict)
    else:
        print("  Insufficient snapshots for trend analysis.")

    # ── Save results ──
    results = {
        "meta": {
            "total_requests": TOTAL,
            "total_time_s"  : total_s,
            "rss_start_mb"  : rss_start,
            "rss_end_mb"    : rss_end,
            "rss_delta_mb"  : round(rss_end - rss_start, 2),
            "timestamp"     : datetime.utcnow().isoformat(),
            "db_state"      : "DEGRADED",
        },
        "status_counts": status_counts,
        "snapshots"    : snapshots,
    }

    with open("phase9c_memory_results.json", "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, default=str)
    print("\n  Saved: phase9c_memory_results.json")
    return results


if __name__ == "__main__":
    asyncio.run(main())
