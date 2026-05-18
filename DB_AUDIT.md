# 🗄️ SHESH9094 — DATABASE AUDIT REPORT

Generated: 2026-05-14 | Auditor: Database Engineer / DBA

---

## DATABASE CONFIGURATION

| Setting | Value | Assessment |
|---------|-------|-----------|
| Engine | PostgreSQL 16 (Supabase) | ✅ Production-grade |
| ORM | SQLAlchemy 2.0 async | ✅ Correct async driver |
| Driver | asyncpg | ✅ Native async |
| Pool Size | 5 | ✅ Appropriate for free tier |
| Max Overflow | 10 | ✅ Burst capacity |
| Pool Recycle | 1800s | ✅ Prevents stale connections |
| Pool Pre-Ping | True | ✅ Validates before use |
| SSL | Required | ✅ Encrypted in transit |
| Connection Timeout | 30s | ✅ Fail-fast |

---

## SCHEMA ANALYSIS

### ORM vs SQL Schema Mismatch (CRITICAL)

The `production_schema.sql` and the SQLAlchemy ORM models are **OUT OF SYNC**:

| Column | ORM Model | SQL Schema | Issue |
|--------|-----------|-----------|-------|
| `users.is_admin` | ✅ Present | ❌ Missing | ORM adds column; SQL doesn't |
| `users.is_super_admin` | ✅ Present | ❌ Missing | |
| `users.onboarding_completed` | ✅ Present | ❌ Missing | |
| `users.preferred_language` | ✅ Present | ❌ Missing | |
| `users.country_code` | ✅ Present | ❌ Missing | |
| `users.role_clearance` | ✅ `INITIALIZING_NODE` default | SQL: `STUDENT` default | **Default value mismatch** |
| `users.state_focus` | ✅ Present | ❌ Missing | |
| `user_settings` table | ✅ ORM model | ❌ Not in SQL | ORM creates it; SQL doesn't |
| `user_profiles` table | ✅ ORM model | ❌ Not in SQL | |
| `activity_logs` table | ✅ ORM model | ❌ Not in SQL | |
| `user_interests` assoc | ✅ ORM | ❌ Not in SQL | |

**Root Cause:** The SQL schema (`production_schema.sql`) is an older version. The application relies on SQLAlchemy `create_all()` at startup to auto-create missing columns/tables, which works but means:

1. The SQL file cannot be used to rebuild the database from scratch
2. Migration tracking via Alembic appears inactive

---

## INDEX ANALYSIS

### Existing Indexes

```sql
ix_users_email ON users(email)          -- ✅ Critical — used in every login
ix_articles_source_url ON articles(source_url)  -- ✅ Unique constraint
ix_articles_published ON articles(published_at DESC)  -- ✅ Feed queries
ix_flashcards_next_review ON flashcards(next_review_at)  -- ✅ SM-2 review queue
ix_bookmarks_user ON bookmarks(user_id)  -- ✅ User bookmark list
ix_notes_user ON user_notes(user_id)     -- ✅ User notes list
```

### Missing Indexes (Performance Impact)

| Table | Missing Index | Query Impact |
|-------|-------------|-------------|
| articles | `title` ILIKE search | 🔴 Full table scan on search |
| articles | `category_id` via join | 🟠 Category filter queries |
| user_notes | `article_id` | 🟡 Notes by article |
| flashcards | `user_id` | 🟡 User flashcard list |
| bookmarks | `article_id` | 🟡 Bookmark existence check |

### Recommended Indexes

```sql
-- Full-text search index for articles (eliminates ILIKE full scans)
CREATE INDEX ix_articles_title_fts ON articles USING gin(to_tsvector('english', title));
CREATE INDEX ix_articles_content_fts ON articles USING gin(to_tsvector('english', content_text));

-- Composite index for category-filtered feed
CREATE INDEX ix_articles_cat_date ON article_categories(category_id, article_id);

-- Covering index for flashcard review queue
CREATE INDEX ix_flashcards_user_review ON flashcards(user_id, next_review_at);
```

---

## QUERY PERFORMANCE ANALYSIS

### Potential N+1 Queries

**Finding:** Article feed loads with `selectinload` for categories and source:

```python
query = select(Article).options(
    selectinload(Article.categories),
    selectinload(Article.source)
)
```

✅ `selectinload` correctly avoids N+1 — generates 3 queries total (article, categories, sources).

**Finding:** Bookmarks endpoint:

```python
result = await db.execute(select(Bookmark).where(Bookmark.user_id == current_user.id))
```

⚠️ Does NOT load the related article — frontend likely receives only IDs. If ArticleDetail needs article data from bookmarks, another query fires. **Verify frontend usage.**

### Slow Query Risk Assessment

| Query | Risk | Reason |
|-------|------|--------|
| ILIKE search on articles.title | 🔴 High | Sequential scan on large table |
| ILIKE search on articles.content_text | 🔴 Critical | content_text is TEXT — massive sequential scan |
| Admin user list with search (ILIKE) | 🟡 Low | Users table is small |
| Analytics COUNT queries | 🟡 Low | COUNT on user table — fast with index |

---

## MIGRATION STATUS

### Alembic Configuration

- `alembic.ini` and `alembic/` directory exist ✅
- BUT: The application uses `Base.metadata.create_all()` at startup
- This means Alembic migrations may not be the authoritative schema source
- `migrate_sh9094.py` in backend root suggests manual migration attempts

**Risk:** Without proper Alembic migration tracking, schema changes in ORM models may not be applied correctly in production (Supabase), especially `ALTER TABLE` operations for existing tables.

**Fix:**

1. Generate initial Alembic revision: `alembic revision --autogenerate -m "initial"`
2. Apply to production: `alembic upgrade head`
3. Remove `create_all()` from startup (or keep as safety net with `checkfirst=True`)

---

## TRANSACTION SAFETY

| Operation | Transaction | Issue |
|-----------|------------|-------|
| register() — create user + settings + profile | ⚠️ Partial | `flush()` then `commit()` — if profile creation fails after flush, user may exist without profile |
| login() — super admin flag update | ✅ Pass | Committed before continuing |
| bookmark toggle | ✅ Pass | Single transaction |
| payment subscription | ✅ Pass | Single commit |
| admin user update | ✅ Pass | Single commit |

**Registration Transaction Bug:**

```python
# In register():
await db.flush()      # User exists in memory
db.add(user_settings) # Added after flush
db.add(profile)       # Added after flush
await db.commit()     # All committed together
```

If the `commit()` fails (e.g., network glitch), a rollback happens correctly. However, if `flush()` succeeds and the application crashes before `commit()`, the flush state is lost — this is acceptable in SQLAlchemy async session.

✅ **Assessment:** Transaction handling is correct for async SQLAlchemy.

---

## DATA INTEGRITY CONSTRAINTS

| Constraint | Status | Risk |
|-----------|--------|------|
| users.email UNIQUE | ✅ | Enforced |
| articles.source_url UNIQUE | ✅ | Prevents duplicates |
| categories.name UNIQUE | ✅ | Prevents duplicate categories |
| bookmarks PRIMARY KEY (user_id, article_id) | ⚠️ Missing | No composite PK in ORM — only in SQL schema |
| flashcards.next_review_at default | ✅ | SM-2 initialization |
| Cascade DELETE on bookmarks | ✅ | User/article deletion cascades |
| Cascade DELETE on notes | ✅ | |

**Missing Composite PK on Bookmarks:**
The SQL schema has `PRIMARY KEY (user_id, article_id)` on bookmarks, but the ORM model uses a simple auto-increment `id` PK. The duplicate bookmark check is done in application code (not DB constraint), creating a TOCTOU (Time of Check to Time of Use) race condition on concurrent requests.

---

## COMMITTED DATABASE FILES (SECURITY)

| File | Size | Risk |
|------|------|------|
| `backend/shesh9094_dev.db` | 147KB | 🔴 May contain real dev user data |
| `backend/shesh9094_diamond.db` | 192KB | 🔴 May contain production test data |
| `backend/test_prod.db` | 176KB | 🔴 May contain test user data |
| `shesh9094_diamond.db` (root) | Present | 🔴 Same concern |

**Immediate Action:** Add `*.db` to `.gitignore`. Purge from git history with `git filter-repo`.

---

## RECOMMENDATIONS

| Priority | Action |
|----------|--------|
| 🔴 P1 | Add FTS index on articles(title, content_text) for semantic search |
| 🔴 P1 | Generate proper Alembic migration from current ORM state |
| 🟠 P2 | Add composite PK / unique constraint on bookmarks(user_id, article_id) in ORM |
| 🟠 P2 | Sync production_schema.sql with ORM models |
| 🟡 P3 | Add index on flashcards(user_id) and articles.category_id join |
| 🟡 P3 | Remove SQLite DB files from repo and git history |
| 🟡 P3 | Implement soft-delete (is_deleted flag) for users and articles |

*End of DB_AUDIT.md*
