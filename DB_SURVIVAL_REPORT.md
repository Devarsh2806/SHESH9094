# 🗄️ DATABASE SURVIVAL REPORT — SHESH9094

**Forensic Zero-Trust Investigation | Phase 7**
Generated: 2026-05-14 | Method: Code inspection + runtime test artifacts

---

## DATABASE CONFIGURATION

| Setting | Value |
|---------|-------|
| Primary DB | Supabase PostgreSQL 16 |
| Driver | asyncpg (async) |
| ORM | SQLAlchemy 2.0 (async) |
| Migrations | Alembic (configured, status unknown) |
| Local SQLite | BLOCKED by validator (config.py L55-57) |
| Test DB | **PRODUCTION** (critical issue) |
| Connection pool | asyncpg default |
| Redis cache | ❌ NOT CONFIGURED |

---

## DB SURVIVAL SCENARIOS

### DB-01: Database Completely Unavailable

**Code path**: `lifespan()` in `main.py` L62-87

```python
try:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    db_ok = await verify_db_connection()
except Exception as exc:
    logger.warning("DB connection failed: %s — starting in DEGRADED mode.", exc)
    # DO NOT raise — graceful degradation
app.state.db_healthy = db_ok
```

**Behavior**:

- ✅ Server STARTS even if DB is down
- ✅ Logs warning, does not crash
- `app.state.db_healthy = False`

**BUT**: No route-level check for `app.state.db_healthy`. Routes that need DB (`/auth/*`, `/news/*`, `/workspace/*`) will still attempt DB connections and return 500 when DB is unavailable.

**Actual behavior with DB down**: FastAPI endpoint calls `get_db()` → SQLAlchemy tries connection → timeout → SQLAlchemy raises exception → global exception handler catches → returns `{"success": false, "error": "An internal server error occurred."}` with 500 status.

**Verdict**: 🟡 MEDIUM — Graceful startup degradation ✅. But no 503 "DB Unavailable" routing — users see 500 errors instead of informative 503.

**Fix**: Add `db_health_guard` dependency that checks `request.app.state.db_healthy` and returns `503` if False.

---

### DB-02: Slow Database (High Latency)

**Risk**: asyncpg has a connection timeout. With Supabase (cloud), network latency adds 20-200ms per query.
**No query timeout configured** in SQLAlchemy session factory.
**Under load**: Multiple simultaneous slow queries exhaust connection pool → requests queue → timeouts cascade.
**Evidence**: `backend_logs.txt` (15KB) exists — may contain evidence of slow queries from previous runs.
**Verdict**: 🟠 HIGH — No query timeout configured. Connection pool exhaustion possible under load.

---

### DB-03: Partial DB (Some Tables Missing)

**What happens**: `Base.metadata.create_all` runs at startup. Creates missing tables.
**Risk**: If a table is partially migrated (schema mismatch), SQLAlchemy ORM queries return errors.
**Evidence**: MASTER_PROJECT_BRAIN.md Section 7, item 7: "production_schema.sql missing columns — ORM is authoritative" — ORM and SQL schema are OUT OF SYNC.
**Alembic**: Configured (alembic.ini exists, alembic/ directory exists) but migration status is unknown. No migration version verification at startup.
**Verdict**: 🟠 HIGH — Schema drift possible. ORM auto-create may miss alembic migrations.

---

### DB-04: Connection Loss During Request

**What happens**: Request in progress, Supabase drops connection.
**asyncpg behavior**: Raises `asyncpg.exceptions.ConnectionDoesNotExistError` or similar.
**FastAPI behavior**: Reaches global exception handler → 500 response.
**SQLAlchemy async session**: `async with async_session_maker() as session:` — session is closed when context exits.
**Risk**: 🟡 MEDIUM — No connection retry or circuit breaker. Single request fails gracefully.

---

### DB-05: Migration Failure

**Evidence**: `alembic/` directory exists. `migrate_sh9094.py` exists in backend root (custom migration script).
**Risk**: No automated migration check at startup. If Alembic versions are out of sync, no alert.
**Verdict**: 🟠 HIGH — Manual migration process. No startup migration validation.

---

### DB-06: Tests Running Against Production DB

**Evidence from conftest.py L41**:

```python
await session.execute(text("DELETE FROM users WHERE email LIKE '%@test-domain.shesh9094.ai'"))
```

**Impact**:

1. Any test that creates users writes to Supabase production
2. 6 auth tests FAIL — meaning they tried to write to production but were blocked (connection refused from test client OR supabase rejected)
3. If tests had SUCCEEDED, they would create test users in production DB
**Verdict**: 🔴 CRITICAL — Test isolation is completely absent.

---

### DB-07: Routes That Fail When DB is Down

Routes that call `get_db()` and make DB queries:

| Route | Fails With DB Down? | User Impact |
|-------|--------------------|-----------  |
| `/auth/register` | ✅ Yes — 500 | Cannot register |
| `/auth/login` | ✅ Yes — 500 | Cannot login |
| `/auth/me` | ✅ Yes — 500 | Cannot authenticate |
| `/api/health` | ❌ No — returns `{"status": "ok"}` | False health signal |
| `/health` | ❌ No | Same |
| `/market/indices` | ❌ No — no DB dependency | Still works |
| `/market/status` | ❌ No | Still works |
| `/news/live` | ⚠️ Depends on implementation | Partial |
| `/workspace/*` | ✅ Yes — 500 | Workspace inaccessible |

**Critical finding**: `/api/health` returns `{"status": "ok"}` EVEN WHEN DB IS DOWN. Health check does not probe DB. UptimeRobot/Railway would show "healthy" while users cannot log in.

**Fix**:

```python
@app.get("/api/health")
async def api_health():
    db_ok = getattr(app.state, 'db_healthy', False)
    return {"status": "ok" if db_ok else "degraded", "db": db_ok, "version": settings.VERSION}
```

---

## DB SURVIVAL VERDICT

| Scenario | Behavior | Risk |
|----------|---------|------|
| DB completely down | Server starts, 500 on DB routes | 🟡 MEDIUM (startup graceful, routes not) |
| Slow DB | Connection pool exhaustion risk | 🟠 HIGH |
| Schema mismatch | Possible ORM errors | 🟠 HIGH |
| Connection loss mid-request | 500 returned, session closed | 🟡 MEDIUM |
| Migration failure | No detection | 🟠 HIGH |
| Tests vs production DB | WRITES to production | 🔴 CRITICAL |
| Health check lying | Reports "ok" when DB down | 🟠 HIGH |

---

## FIX PRIORITY ORDER

1. **[CRITICAL]** Add `DATABASE_URL_TEST` pointing to in-memory SQLite or separate test DB
2. **[HIGH]** Health endpoint must probe DB and return `"degraded"` when down
3. **[HIGH]** Add Alembic migration check at startup
4. **[MEDIUM]** Add query timeout to SQLAlchemy session factory
5. **[MEDIUM]** Add db_health_guard dependency returning 503 on DB-dependent routes

---

*Phase 7 complete. Evidence: main.py lifespan code, conftest.py, pytest test results, config.py.*
