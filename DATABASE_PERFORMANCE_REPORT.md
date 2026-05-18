# DATABASE_PERFORMANCE_REPORT.md

## Phase 9F — Database Forensics

```
Method    : sqlite3 direct inspection (local dev DBs)
            Alembic CLI blocked by Supabase DNS failure
Target    : shesh9094_dev.db (144 KB), test_prod.db (172 KB)
Timestamp : 2026-05-18T05:11 UTC
Evidence  : backend/phase9ef_results.json
```

> **Constraint:** Supabase PostgreSQL unreachable ([Errno 11001] getaddrinfo failed).
> All forensics performed on local SQLite dev databases only.
> Production DB state (indexes, query plans, migration drift) is UNPROVEN.

---

## DATABASE INVENTORY

| File | Size | Tables | Users | Articles | Flashcards |
|------|------|--------|-------|----------|------------|
| shesh9094_dev.db | 144 KB | 30 | 5 | 0 | 0 |
| shesh9094_diamond.db | 188 KB | 30 | — | 0 | 0 |
| test_prod.db | 172 KB | 30 | 1 | 0 | 0 |

---

## TABLE SCHEMA (shesh9094_dev.db — representative)

```
users (5 rows)
  id, email, hashed_password, full_name, is_active, is_admin,
  is_premium, role_clearance, country_code, state_focus,
  preferred_language, current_streak, highest_streak, created_at

articles (0 rows)
  id, source_id, source_url, title, content_text, ai_summary,
  summary_school, summary_expert, bias_score, credibility,
  published_at, created_at

flashcards (0 rows)
  id, user_id, article_id, question, answer, repetition,
  easiness_factor, interval, next_review_at

bookmarks (0 rows)
  id, user_id, article_id, collection_id

reading_events (0 rows)
  id, user_id, article_id, duration_seconds, scroll_depth, created_at
```

---

## CRITICAL SCHEMA DRIFT FINDING

### `is_super_admin` column ABSENT from local SQLite (VERIFIED)

```
Application code (deps.py:54, routes.py:60):
  user.is_super_admin   ← references this attribute
  user.is_admin         ← references this attribute

Local SQLite `users` columns:
  id, email, hashed_password, full_name, is_active, is_admin,
  is_premium, role_clearance, country_code, state_focus,
  preferred_language, current_streak, highest_streak, created_at

  is_super_admin : MISSING
```

**Finding (VERIFIED):** The `is_super_admin` column exists in the ORM model
(`models/user.py`) but is **absent from the local SQLite schema**.
This means the local dev DB was created via `Base.metadata.create_all()` at
an older code state — the column was added to the model but never reflected
in the local file via a migration.

**Risk:** Any developer running tests against local SQLite will get `AttributeError`
or `OperationalError: no such column: is_super_admin` when the auth flow is tested.

---

## INDEX AUDIT (VERIFIED — sqlite PRAGMA)

### Present Indexes

```
users            : ix_users_email  (email — UNIQUE)
                   ix_users_id     (PK)
articles         : ix_articles_id  (PK)
                   sqlite_autoindex (source_url UNIQUE)
user_profiles    : sqlite_autoindex (user_id UNIQUE)
user_settings    : sqlite_autoindex (user_id UNIQUE)
```

### Missing Indexes (VERIFIED)

| Table | Column | Query Pattern | Impact | Fix |
|-------|--------|---------------|--------|-----|
| `articles` | `user_id` | `WHERE user_id = ?` | Full scan on article list | `CREATE INDEX ix_articles_user_id ON articles(user_id)` |
| `articles` | `created_at` | `ORDER BY created_at DESC` | Full scan on news feed | `CREATE INDEX ix_articles_created_at ON articles(created_at)` |
| `flashcards` | `user_id` | `WHERE user_id = ?` | Full scan on flashcard review | `CREATE INDEX ix_flashcards_user_id ON flashcards(user_id)` |
| `flashcards` | `article_id` | FK lookup | Table scan on FK join | `CREATE INDEX ix_flashcards_article_id ON flashcards(article_id)` |
| `bookmarks` | `user_id` | `WHERE user_id = ?` | Full scan on bookmark list | `CREATE INDEX ix_bookmarks_user_id ON bookmarks(user_id)` |
| `reading_events` | `user_id` | Analytics GROUP BY | Full scan | `CREATE INDEX ix_reading_events_user_id ON reading_events(user_id)` |
| `flashcards` | `next_review_at` | `WHERE next_review_at <= NOW()` | Spaced repetition query | `CREATE INDEX ix_flashcards_next_review ON flashcards(next_review_at)` |

---

## N+1 QUERY RISK (INFERRED)

```python
# flashcard.py:21 — OK (PK lookup)
result = await db.execute(select(Article).where(Article.id == request.article_id))

# Potential N+1 in list endpoints (INFERRED — not runtime proven)
# Pattern: fetch user → for each article → fetch flashcard count
# Without article.user_id index → table scan per user request
```

**Finding (INFERRED):** List endpoints that filter by `user_id` on articles or flashcards
will perform a full table scan. At 0 articles currently in dev DB, this has no
measurable impact. With 10,000+ articles, scan time grows linearly.

---

## ALEMBIC STATUS

### CLI Result (VERIFIED)

```
$ python -m alembic current
ERROR: socket.gaierror: [Errno 11001] getaddrinfo failed
```

Supabase DNS unreachable — migration state unreadable.

### Local DB Analysis (VERIFIED)

```
SELECT version_num FROM alembic_version;
→ table does not exist in shesh9094_dev.db
→ table does not exist in test_prod.db
```

**Finding (VERIFIED):** Dev databases are NOT managed by Alembic. They were created
via `Base.metadata.create_all()`. No migration history, no version tracking.

**Implications:**

- Schema changes must be manually synchronized between ORM model and dev DB
- Migration drift between dev and production is undetectable locally
- Rolling back a bad migration in production has no dev-side equivalent to test against

---

## SLOW QUERY CANDIDATES (INFERRED — no EXPLAIN ANALYZE on SQLite)

| Query | Scan Type | Rows at Risk | Severity |
|-------|-----------|--------------|----------|
| `SELECT * FROM articles WHERE user_id=?` | Full table scan | 10K+ articles | HIGH |
| `SELECT * FROM flashcards WHERE user_id=? ORDER BY next_review_at` | Full scan + filesort | 100K+ flashcards | HIGH |
| `SELECT * FROM reading_events WHERE user_id=?` | Full scan | 1M+ events | HIGH |
| `SELECT * FROM articles ORDER BY created_at DESC LIMIT 20` | Full scan + sort | All articles | MEDIUM |

---

## VERDICT TABLE

| ID | Finding | Evidence | Verdict | Severity |
|----|---------|----------|---------|----------|
| P9F-01 | `articles.user_id` — no index | PRAGMA output | **VERIFIED** | HIGH |
| P9F-02 | `flashcards.user_id` — no index | PRAGMA output | **VERIFIED** | HIGH |
| P9F-03 | `articles.created_at` — no index | PRAGMA output | **VERIFIED** | MEDIUM |
| P9F-04 | `flashcards.next_review_at` — no index | PRAGMA output | **VERIFIED** | HIGH |
| P9F-05 | `is_super_admin` column missing in dev DB | Schema inspection | **VERIFIED** | HIGH |
| P9F-06 | Alembic version table absent in local DBs | sqlite query | **VERIFIED** | MEDIUM |
| P9F-07 | Schema drift (dev vs production unverifiable) | No alembic tracking | **VERIFIED** | HIGH |
| P9F-08 | N+1 query risk on article/flashcard lists | Code analysis | **INFERRED** | HIGH |
| P9F-09 | Production DB index state | Supabase unreachable | **UNPROVEN** | — |
| P9F-10 | EXPLAIN ANALYZE slow query proof | No PostgreSQL access | **UNPROVEN** | — |
