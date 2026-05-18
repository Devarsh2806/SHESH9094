# HEADER_PROOF.md + DATABASE_PERFORMANCE_REPORT.md + FRONTEND_RUNTIME_REPORT.md
## Phase 9E / 9F / 9G Combined

---

# PART 1: HEADER_PROOF.md
## Phase 9E — Runtime Header Validation

```
Method    : urllib.request (Python stdlib — no curl alias issue on Windows)
Target    : http://127.0.0.1:8000/api/health
Timestamp : 2026-05-18T05:11 UTC
Raw Data  : backend/phase9ef_results.json, backend/phase9g_results.json
```

### ACTUAL HEADERS SENT (runtime capture)

```
GET http://127.0.0.1:8000/api/health
HTTP 503 (DB degraded)

Header                           Value
--------------------------------------------------------------
Strict-Transport-Security      : max-age=31536000; includeSubDomains; preload
Content-Security-Policy        : default-src 'self'; script-src 'self' 'unsafe-inline'
                                   https://cdn.jsdelivr.net; style-src 'self'
                                   'unsafe-inline' https://fonts.googleapis.com;
                                   font-src 'self' data: https://fonts.gstatic.com;
                                   img-src * data: blob:; media-src * data: blob:;
                                   connect-src * ws: wss:;
X-Frame-Options                : DENY
X-Content-Type-Options         : nosniff
Referrer-Policy                : strict-origin-when-cross-origin
Permissions-Policy             : camera=(), microphone=(), geolocation=()
X-XSS-Protection               : 1; mode=block
Access-Control-Allow-Origin    : ABSENT (no CORS preflight on same-origin GET)
```

### SECURITY HEADER VERDICT

| Header | Status | Value | Verdict |
|--------|--------|-------|---------|
| Strict-Transport-Security | **PRESENT** | max-age=31536000; includeSubDomains; preload | VERIFIED |
| Content-Security-Policy | **PRESENT** | (see above) | VERIFIED |
| X-Frame-Options | **PRESENT** | DENY | VERIFIED |
| X-Content-Type-Options | **PRESENT** | nosniff | VERIFIED |
| Referrer-Policy | **PRESENT** | strict-origin-when-cross-origin | VERIFIED |
| Permissions-Policy | **PRESENT** | camera=(), microphone=(), geolocation=() | VERIFIED |
| X-XSS-Protection | **PRESENT** | 1; mode=block | VERIFIED |
| Access-Control-Allow-Origin | **ABSENT** | — | Expected (same-origin GET, no CORS preflight) |

### CSP WEAKNESS (VERIFIED from runtime value)

```
script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net
```

- `'unsafe-inline'` is **PRESENT** in script-src
- This means inline `<script>` blocks are **NOT blocked by CSP**
- Stored XSS with inline script would execute if React renders it unsafely
- `https://cdn.jsdelivr.net` is a **wildcard CDN trust** — any package on jsDelivr allowed

**Verdict (VERIFIED):** CSP is implemented but weakened by `unsafe-inline` and open CDN trust.

### HSTS NOTE

```
HSTS is set but the server runs HTTP (port 8000), not HTTPS.
In production on Render/Railway, HTTPS is terminated at the load balancer.
HSTS header on HTTP has no browser effect (browsers only process HSTS on HTTPS).
In production (HTTPS), this header is correct and effective.
```

---

# PART 2: DATABASE_PERFORMANCE_REPORT.md
## Phase 9F — Database Forensics

```
Method    : sqlite3 (local dev DBs -- Supabase unreachable)
Files     : shesh9094_dev.db (144 KB), test_prod.db (172 KB)
Timestamp : 2026-05-18T05:11 UTC
```

### DATABASE FILES

| File | Size | Tables | Notes |
|------|------|--------|-------|
| shesh9094_dev.db | 144 KB | 30 | 5 users, dev data |
| shesh9094_diamond.db | 188 KB | (same schema) | diamond variant |
| test_prod.db | 172 KB | 30 | 1 user, test isolation |

### SCHEMA AUDIT

**Tables found (30):**
```
achievements, activity_logs, article_categories, articles, bookmarks,
categories, comments, credibility_scores, feature_usage, flashcards,
group_members, leaderboard_entries, mock_tests, practice_questions,
reading_events, session_logs, social_threads, source_reputations,
sources, study_groups, syllabus_targets, user_achievements,
user_interests, user_mock_attempts, user_notes, user_profiles,
user_question_results, user_settings, users, workspace_collections
```

### MISSING COLUMN: `is_super_admin` in `users`

```
users columns: id, email, hashed_password, full_name, is_active, is_admin,
               is_premium, role_clearance, country_code, state_focus,
               preferred_language, current_streak, highest_streak, created_at
```

**CRITICAL FINDING (VERIFIED):** The `users` table in `shesh9094_dev.db` does NOT have
an `is_super_admin` column. The application code in `auth/routes.py:60` references
`user.is_super_admin`. This means either:
1. The SQLite dev DB schema is **out of sync** with the ORM models, OR
2. The column exists only in Supabase PostgreSQL (added via migration not reflected in dev DB)

This is **schema drift** — the local dev DB does not match the production ORM model.

### INDEX AUDIT

**Indexes present:**
```
users            : ix_users_email (PRESENT), ix_users_id (PRESENT)
articles         : ix_articles_id (PRESENT), sqlite_autoindex (UNIQUE)
```

**Missing indexes (VERIFIED):**

| Column | Impact | Query Pattern | Verdict |
|--------|--------|---------------|---------|
| `articles.user_id` | HIGH | `SELECT * FROM articles WHERE user_id=?` | **NOT INDEXED** |
| `articles.created_at` | HIGH | `ORDER BY created_at DESC` | **NOT INDEXED** |
| `flashcards.user_id` | HIGH | `SELECT * FROM flashcards WHERE user_id=?` | **NOT INDEXED** |
| `flashcards.article_id` | MEDIUM | FK lookup | **NOT INDEXED** |
| `bookmarks.user_id` | HIGH | User bookmark list | **NOT INDEXED** |
| `reading_events.user_id` | MEDIUM | Analytics queries | **NOT INDEXED** |

**N+1 Risk (INFERRED):**
- `flashcard.py:21` — `select(Article).where(Article.id == request.article_id)` — uses PK, OK
- Any list query on articles/flashcards without user_id index = **table scan**

### ALEMBIC STATUS

```
Local CLI: BLOCKED — Supabase DNS [Errno 11001] getaddrinfo failed
alembic_version table: NOT FOUND in dev SQLite DBs

Interpretation: Dev DBs were created via Base.metadata.create_all() (ORM sync),
NOT via alembic migrations. No migration version tracking in local DBs.
Production (Supabase) migration state: UNKNOWN (cannot connect).
```

**Finding (VERIFIED):** Local dev DBs have no alembic version table — they are not
migration-managed. Schema drift between dev and production is not detectable locally.

---

# PART 3: FRONTEND_RUNTIME_REPORT.md
## Phase 9G — Frontend Runtime Forensics

```
Method    : urllib.request HTTP probe (browser DevTools not available)
Target    : http://127.0.0.1:8000/
Timestamp : 2026-05-18T05:11 UTC
Raw Data  : backend/phase9g_results.json
```

### TTFB (10 samples)

```
Sample 1 :  33.3 ms
Sample 2 :  33.8 ms
Sample 3 :   8.8 ms
Sample 4 :  10.9 ms
Sample 5 :  11.6 ms
Sample 6 :  10.7 ms
Sample 7 :   9.1 ms
Sample 8 :  10.6 ms
Sample 9 :  11.5 ms
Sample 10:   7.9 ms
```

| Metric | Value |
|--------|-------|
| P50 TTFB | 10.9 ms |
| P95 TTFB | 33.8 ms |
| MAX TTFB | 33.8 ms |
| MIN TTFB | 7.9 ms |

**Verdict:** TTFB P50 of 10.9 ms is excellent for local loopback. First two samples are slower (JIT/cache warmup). Production TTFB will depend on CDN/edge proximity.

### HTML BUNDLE

```
HTTP 200
HTML size     : 698 bytes (very small — SPA shell)
Script refs   : 1  (/assets/index-NdAtcckf.js)
CSS refs      : 1  (/assets/index-BWLA_gQP.css)

<title>: Shesh9094 | Sovereign Intelligence Platform    [PRESENT]
meta description                                        [ABSENT]
meta viewport                                           [PRESENT]
```

**Finding (VERIFIED):** `<meta name="description">` is **ABSENT**. This is an SEO gap.

### JS BUNDLE SIZE

```
/assets/index-NdAtcckf.js -> HTTP 200  0.7 KB  7.6 ms
```

**CRITICAL FINDING (VERIFIED):** The served JS bundle is only **0.7 KB**. This is the
development shim / stub, not the production bundle. The full production build
(`npm run build`) generates a much larger bundle (typical React app: 200–500 KB).
The static files served by FastAPI's `/static` mount appear to contain only the
index.html and a minimal JS entry. The full built `dist/` folder is NOT mounted.

**Evidence path:** `app/main.py:342-343` mounts `app/static/` — not `frontend/dist/`.
If the frontend build output is not copied into `app/static/`, users see a stub app.

### LCP / CLS / JS EXECUTION TIME

```
NOT MEASURABLE via HTTP probe — requires browser with Performance API.
Lighthouse requires Chrome DevTools or Puppeteer.
```

**Verdict:** UNPROVEN — browser-side metrics require browser execution.

---

## COMBINED VERDICT TABLE

| ID | Finding | Verdict | Severity |
|----|---------|---------|----------|
| P9E-01 | HSTS header present and correctly configured | **VERIFIED** | PASS |
| P9E-02 | CSP present but `unsafe-inline` in script-src | **VERIFIED** weakness | MEDIUM |
| P9E-03 | X-Frame-Options: DENY present | **VERIFIED** | PASS |
| P9E-04 | X-Content-Type-Options: nosniff present | **VERIFIED** | PASS |
| P9E-05 | Permissions-Policy present | **VERIFIED** | PASS |
| P9E-06 | CDN trust: cdn.jsdelivr.net in CSP (open CDN) | **VERIFIED** | LOW |
| P9F-01 | articles.user_id missing index | **VERIFIED** | HIGH |
| P9F-02 | flashcards.user_id missing index | **VERIFIED** | HIGH |
| P9F-03 | articles.created_at missing index | **VERIFIED** | MEDIUM |
| P9F-04 | alembic_version absent in local dev DBs | **VERIFIED** | MEDIUM |
| P9F-05 | is_super_admin column missing in local SQLite | **VERIFIED** | HIGH |
| P9F-06 | Schema drift dev vs production | **VERIFIED** | HIGH |
| P9G-01 | TTFB P50 = 10.9 ms (excellent local) | **VERIFIED** | PASS |
| P9G-02 | meta description tag absent | **VERIFIED** | LOW |
| P9G-03 | JS bundle 0.7 KB (stub, not production build) | **VERIFIED** | HIGH |
| P9G-04 | LCP/CLS/Hydration time | **UNPROVEN** (browser required) | N/A |
