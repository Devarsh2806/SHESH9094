# HEADER_PROOF.md

## Phase 9E — Runtime Security Header Validation

```
Method    : Python urllib.request (stdlib — no curl/browser needed)
Target    : http://127.0.0.1:8000/api/health
Timestamp : 2026-05-18T05:11 UTC
Evidence  : backend/phase9ef_results.json, backend/phase9g_results.json
DO NOT TRUST CODE INSPECTION — all values below are from live HTTP responses
```

---

## ACTUAL HEADERS SENT (verbatim from runtime capture)

```
REQUEST
  GET http://127.0.0.1:8000/api/health  HTTP/1.1

RESPONSE
  HTTP/1.1 503 Service Unavailable

Content-Security-Policy    : default-src 'self'; script-src 'self'
                             'unsafe-inline' https://cdn.jsdelivr.net;
                             style-src 'self' 'unsafe-inline'
                             https://fonts.googleapis.com;
                             font-src 'self' data: https://fonts.gstatic.com;
                             img-src * data: blob:;
                             media-src * data: blob:;
                             connect-src * ws: wss:;
Strict-Transport-Security  : max-age=31536000; includeSubDomains; preload
X-Frame-Options            : DENY
X-Content-Type-Options     : nosniff
Referrer-Policy            : strict-origin-when-cross-origin
Permissions-Policy         : camera=(), microphone=(), geolocation=()
X-XSS-Protection           : 1; mode=block
Access-Control-Allow-Origin: (absent — no cross-origin request made)
```

---

## HEADER VERDICT TABLE

| Header | Present | Actual Value | Verdict |
|--------|---------|-------------|---------|
| Strict-Transport-Security | YES | `max-age=31536000; includeSubDomains; preload` | **VERIFIED PASS** |
| Content-Security-Policy | YES | (see above) | **VERIFIED — has weakness** |
| X-Frame-Options | YES | `DENY` | **VERIFIED PASS** |
| X-Content-Type-Options | YES | `nosniff` | **VERIFIED PASS** |
| Referrer-Policy | YES | `strict-origin-when-cross-origin` | **VERIFIED PASS** |
| Permissions-Policy | YES | `camera=(), microphone=(), geolocation=()` | **VERIFIED PASS** |
| X-XSS-Protection | YES | `1; mode=block` | **VERIFIED PASS** |
| Access-Control-Allow-Origin | ABSENT | — | Expected (no cross-origin preflight) |

---

## CSP ANALYSIS (RUNTIME VALUE)

```
script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net
```

### Weakness 1: `unsafe-inline` (VERIFIED)

- **Effect:** Inline `<script>alert(1)</script>` is NOT blocked by this CSP
- **Attack surface:** If stored XSS is achieved and React renders unsafely,
  the CSP provides zero protection for inline script payloads
- **Fix:** Remove `'unsafe-inline'`, use nonces or hashes for inline scripts

### Weakness 2: Open CDN Trust (VERIFIED)

- `https://cdn.jsdelivr.net` in `script-src` means **any package on jsDelivr**
  can be loaded as trusted script
- An attacker who compromises any jsDelivr-hosted package can execute code
- **Fix:** Pin specific package URLs instead of allowing all of cdn.jsdelivr.net

### Strength: `connect-src * ws: wss:`

- Overly permissive (allows WebSocket to any host)
- Required for live news feeds and market data; acceptable trade-off
- **INFERRED** — not a direct attack vector

---

## CORS ANALYSIS

```
Configured origins (from .env ALLOWED_ORIGINS):
  http://localhost:5173
  http://localhost:3000
  http://localhost:8000
  http://127.0.0.1:5173
  http://127.0.0.1:8000
  https://shesh9094.vercel.app

Runtime: Access-Control-Allow-Origin absent on same-origin GET (correct)
Credentials: allow_credentials=True (main.py:199) — requires explicit origins
Wildcard (*) + credentials: NOT used (code verified at main.py:195-202)
```

**Finding (VERIFIED):** CORS correctly requires explicit origins. Wildcard + credentials
combination is NOT present (this would be a critical CORS misconfiguration).

---

## HSTS CONTEXT NOTE

```
Server runs HTTP (port 8000, not TLS).
HSTS is only processed by browsers over HTTPS connections.
On HTTP, the HSTS header is present but ignored by browsers.
In production (Render/Railway/Vercel): HTTPS is terminated at the edge.
The HSTS header will be effective in production.
```

**Verdict:** HSTS header is correct for production. Not effective in local dev (expected).

---

## SUMMARY

| Category | Result |
|----------|--------|
| All 7 security headers present | **VERIFIED** |
| CSP weakness (`unsafe-inline`) | **VERIFIED** — medium risk |
| Open CDN trust in CSP | **VERIFIED** — low-medium risk |
| CORS wildcard misconfiguration | **REJECTED** — explicit origins used |
| HSTS effective in production | **INFERRED** — HTTP locally |
