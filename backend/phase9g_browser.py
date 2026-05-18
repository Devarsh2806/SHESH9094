"""Phase 9G -- Browser/Lighthouse forensics via Python HTTP (no browser required)."""
import urllib.request
import urllib.error
import time
import json
import re

BASE = "http://127.0.0.1:8000"

print("="*60)
print("PHASE 9G -- FRONTEND RUNTIME FORENSICS")
print("="*60)

results = {}

# ── 1. TTFB measurement (10 samples) ──
print("\n-- TTFB (10 samples, GET /) --")
ttfbs = []
for i in range(10):
    t0 = time.perf_counter()
    try:
        req = urllib.request.Request(BASE + "/", method="GET")
        try:
            resp = urllib.request.urlopen(req, timeout=5)
            body = resp.read()
            status = resp.status
        except urllib.error.HTTPError as e:
            body = e.read()
            status = e.code
        ttfb = round((time.perf_counter() - t0) * 1000, 1)
        ttfbs.append(ttfb)
        print("  sample %2d: %s ms  HTTP %d  bytes=%d" % (i+1, ttfb, status, len(body)))
    except Exception as e:
        print("  sample %2d: ERROR %s" % (i+1, e))

if ttfbs:
    s = sorted(ttfbs)
    print("\n  TTFB P50=%.1f ms  P95=%.1f ms  MAX=%.1f ms  MIN=%.1f ms" % (
        s[len(s)//2], s[int(len(s)*0.95)], max(s), min(s)))
    results["ttfb_samples_ms"] = ttfbs
    results["ttfb_p50_ms"]     = s[len(s)//2]
    results["ttfb_max_ms"]     = max(s)

# ── 2. HTML bundle inspection ──
print("\n-- HTML BUNDLE ANALYSIS --")
try:
    req = urllib.request.Request(BASE + "/", method="GET")
    try:
        resp = urllib.request.urlopen(req, timeout=5)
        html = resp.read().decode("utf-8", errors="replace")
        status = resp.status
        ct = dict(resp.headers).get("Content-Type", "")
    except urllib.error.HTTPError as e:
        html = e.read().decode("utf-8", errors="replace")
        status = e.code
        ct = dict(e.headers).get("Content-Type", "")

    print("  HTTP status      : %d" % status)
    print("  Content-Type     : %s" % ct)
    print("  HTML size        : %d bytes" % len(html))

    # Count JS/CSS references
    scripts = re.findall(r'<script[^>]+src=["\']([^"\']+)["\']', html)
    stylesheets = re.findall(r'<link[^>]+href=["\']([^"\']+\.css)["\']', html)
    print("  Script tags      : %d" % len(scripts))
    print("  Stylesheet tags  : %d" % len(stylesheets))
    for s in scripts:
        print("    JS: %s" % s)
    for s in stylesheets:
        print("    CSS: %s" % s)

    # Check meta tags
    meta_desc    = re.search(r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']+)', html, re.I)
    meta_viewport = re.search(r'<meta[^>]+name=["\']viewport["\']', html, re.I)
    title_tag    = re.search(r'<title>([^<]+)</title>', html)
    print("  <title>          : %s" % (title_tag.group(1) if title_tag else "MISSING"))
    print("  meta description : %s" % (meta_desc.group(1)[:80] if meta_desc else "MISSING"))
    print("  meta viewport    : %s" % ("PRESENT" if meta_viewport else "MISSING"))

    results["html_size_bytes"]  = len(html)
    results["script_count"]     = len(scripts)
    results["stylesheet_count"] = len(stylesheets)
    results["has_title"]        = bool(title_tag)
    results["has_meta_desc"]    = bool(meta_desc)
    results["has_viewport"]     = bool(meta_viewport)
    results["scripts"]          = scripts
    results["stylesheets"]      = stylesheets

    # ── 3. Fetch JS bundle sizes ──
    print("\n-- JS BUNDLE SIZES --")
    for src in scripts[:8]:  # limit to first 8
        url = src if src.startswith("http") else BASE + src
        try:
            t0 = time.perf_counter()
            req2 = urllib.request.Request(url, method="GET")
            try:
                r2 = urllib.request.urlopen(req2, timeout=10)
                chunk = r2.read()
                r2_status = r2.status
                r2_ct = dict(r2.headers).get("Content-Type", "")
            except urllib.error.HTTPError as e2:
                chunk = e2.read()
                r2_status = e2.code
                r2_ct = dict(e2.headers).get("Content-Type", "")
            fetch_ms = round((time.perf_counter() - t0) * 1000, 1)
            size_kb  = round(len(chunk) / 1024, 1)
            print("  %s -> %d  %s KB  %s ms" % (src[-60:], r2_status, size_kb, fetch_ms))
        except Exception as e:
            print("  %s -> ERROR: %s" % (src[-60:], e))

except Exception as e:
    print("  HTML fetch error: %s" % e)

# ── 4. CSP analysis from actual response header ──
print("\n-- CSP FROM ACTUAL RESPONSE --")
try:
    req3 = urllib.request.Request(BASE + "/api/health", method="GET")
    try:
        r3 = urllib.request.urlopen(req3, timeout=5)
        resp_headers = dict(r3.headers)
        r3_status = r3.status
    except urllib.error.HTTPError as e3:
        resp_headers = dict(e3.headers)
        r3_status = e3.code

    csp = resp_headers.get("Content-Security-Policy") or resp_headers.get("content-security-policy")
    hsts = resp_headers.get("Strict-Transport-Security") or resp_headers.get("strict-transport-security")
    xfo  = resp_headers.get("X-Frame-Options") or resp_headers.get("x-frame-options")
    xcto = resp_headers.get("X-Content-Type-Options") or resp_headers.get("x-content-type-options")
    ref  = resp_headers.get("Referrer-Policy") or resp_headers.get("referrer-policy")
    perm = resp_headers.get("Permissions-Policy") or resp_headers.get("permissions-policy")
    xxss = resp_headers.get("X-XSS-Protection") or resp_headers.get("x-xss-protection")
    cors_origin = resp_headers.get("Access-Control-Allow-Origin") or resp_headers.get("access-control-allow-origin")

    print("  HTTP %d" % r3_status)
    print("  Content-Security-Policy    : %s" % (csp[:120] if csp else "ABSENT"))
    print("  Strict-Transport-Security  : %s" % (hsts or "ABSENT"))
    print("  X-Frame-Options            : %s" % (xfo or "ABSENT"))
    print("  X-Content-Type-Options     : %s" % (xcto or "ABSENT"))
    print("  Referrer-Policy            : %s" % (ref or "ABSENT"))
    print("  Permissions-Policy         : %s" % (perm or "ABSENT"))
    print("  X-XSS-Protection           : %s" % (xxss or "ABSENT"))
    print("  Access-Control-Allow-Origin: %s" % (cors_origin or "ABSENT"))

    results["actual_headers"] = {
        "Content-Security-Policy"   : csp,
        "Strict-Transport-Security" : hsts,
        "X-Frame-Options"           : xfo,
        "X-Content-Type-Options"    : xcto,
        "Referrer-Policy"           : ref,
        "Permissions-Policy"        : perm,
        "X-XSS-Protection"          : xxss,
        "Access-Control-Allow-Origin": cors_origin,
        "raw_all"                   : {k: v for k, v in resp_headers.items()},
    }
    results["csp_unsafe_inline"] = "unsafe-inline" in (csp or "")
    results["hsts_present"]      = bool(hsts)

except Exception as e:
    print("  Header fetch error: %s" % e)

with open("phase9g_results.json", "w", encoding="utf-8") as f:
    json.dump(results, f, indent=2, default=str)
print("\nSaved: phase9g_results.json")
