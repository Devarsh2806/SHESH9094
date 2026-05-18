# 🏗️ BUILD FORENSICS — SHESH9094

**Forensic Zero-Trust Investigation | Phase 3**
Generated: 2026-05-14 | Evidence: Runtime execution (tier 1)

---

## FRONTEND BUILD (npm run build)

### Status: ✅ EXIT CODE 0 — BUILD SUCCEEDED

```
Build Command:    npm run build
Cwd:              frontend/
Duration:         4.42 seconds
tsc + vite build: Both passed
TypeScript check: PASS (npx tsc --noEmit — exit code 0, no output)
ESLint:           PASS (npm run lint — exit code 0, zero errors)
```

### ⚠️ WARNINGS (Not Errors — But Risky)

| Warning | File | Size | Threshold | Risk |
|---------|------|------|-----------|------|
| Chunk too large | `KnowledgeHub-9DxdYg3k.js` | **1,329.50 kB** (gzip: 355.94 kB) | 500 kB | 🔴 HIGH — 2.65× over limit |
| — | `index-hERWqNkK.js` | 247.92 kB (gzip: 78.50 kB) | 500 kB | ✅ Under |
| — | `proxy-BRBOcPro.js` | 120.61 kB (gzip: 39.14 kB) | 500 kB | ✅ Under |
| — | `OnboardingWizard-B5oSLyFH.js` | 38.42 kB | 500 kB | ✅ Under |

### Bundle Size Analysis

| Category | Largest Bundle | Size |
|----------|---------------|------|
| 🔴 CRITICAL | KnowledgeHub | 1,329 kB |
| Framework | index (React core+redux) | 248 kB |
| API Client | proxy | 121 kB |
| Onboarding | OnboardingWizard | 38 kB |
| Dashboard | Dashboard | 23 kB |
| Total dist size | All assets | ~2.1 MB raw |

**Root cause of KnowledgeHub size**: Three.js (`proxy-BRBOcPro.js`) is NOT the culprit (120KB). KnowledgeHub itself is importing a massive dependency. Likely `react-force-graph` or `three` inside the KnowledgeHub component bundle.

### TypeScript Check Results

```
Command: npx tsc --noEmit
Exit code: 0
Errors: 0
Warnings: 0
```

✅ **PASS — Zero TypeScript errors.**

### ESLint Results

```
Command: npm run lint
Exit code: 0
Errors: 0
Warnings: 0
```

✅ **PASS — Zero lint errors.**

> Note: ESLint passes because the `eslint-disable` comment in KnowledgeGraph3D.tsx suppresses the `any` warning. The suppression itself is the debt, not an error.

---

## BACKEND STARTUP TEST

### Config Load Test

```
Command: python -c "from app.core.config import settings; print('Config OK, SECRET_KEY:', settings.SECRET_KEY[:10])"
Output:  Config OK, SECRET_KEY: SHESH9094_ ...
Exit:    0
```

✅ Config loads. ⚠️ SECRET_KEY confirmed as plaintext phrase.

### Backend Full Startup

Not tested in this session (requires live Supabase connection). Based on previous session evidence and `backend_logs.txt` (15KB exists), backend has started successfully before.

---

## PYTEST RESULTS — RUNTIME EVIDENCE (tier 1)

```
Command:  python -m pytest tests/ -v --tb=short
Platform: win32 — Python 3.11.7, pytest-9.0.2
Collected: 17 items
```

| Test | Result | Failure Reason |
|------|--------|---------------|
| test_api_health_status | ✅ PASSED | — |
| test_strict_jwt_guard_enforcement | ❌ FAILED | Connection refused (backend not running during test) |
| test_cors_preflight_active | ✅ PASSED | — |
| test_health_returns_version | ✅ PASSED | — |
| test_captcha_endpoint_no_answer_leak | ✅ PASSED | — |
| test_market_indices_endpoint | ✅ PASSED | — |
| test_market_status_endpoint | ✅ PASSED | — |
| test_forgot_password_no_enumeration | ✅ PASSED | — |
| test_user_registration | ❌ FAILED | DB connection refused (Supabase unreachable from test environment) |
| test_duplicate_registration_edge_case | ❌ FAILED | DB connection refused |
| test_password_validation_edge_case | ✅ PASSED | Local validation, no DB needed |
| test_user_login | ❌ FAILED | DB connection refused |
| test_invalid_login_edge_case | ❌ FAILED | DB connection refused |
| test_get_current_user_profile | ❌ FAILED | DB connection refused |
| test_database_connection_probe | ❌ ERROR | Async fixture not supported (missing pytest-asyncio) |
| test_async_crud_operations | ❌ ERROR | Async fixture not supported |
| test_database_constraint_edge_case | ❌ ERROR | Async fixture not supported |

### Test Summary

```
✅ PASSED:  8/17 (47%)
❌ FAILED:  6/17 (35%)
❌ ERROR:   3/17 (18%)
Exit code: 1 (FAILURE)
```

### Root Cause Analysis

**Failure Group 1 (6 tests)**: DB-dependent tests fail because:

1. Tests connect to PRODUCTION Supabase (`postgresql+asyncpg://postgres:bJZgR...@supabase.co:5432/postgres`)
2. Supabase connection pool may block test client connections
3. OR tests run without backend process (TestClient tests directly)

**Failure Group 2 (3 tests)**: `test_database_*.py` uses `async def db_session()` fixture but `pytest-asyncio` is not installed. `pluggy` raises `PytestRemovedIn9Warning` which becomes an ERROR in pytest 9.

---

## MISSING TESTS (Documented vs. Actual)

| Documented Feature | Has Test? | Actual Coverage |
|-------------------|-----------|----------------|
| Registration | ✅ | Fails against prod DB |
| Login | ✅ | Fails against prod DB |
| JWT guard | ✅ | Fails (connection) |
| Captcha | ✅ | PASSES |
| Forgot password | ✅ | PASSES |
| AI endpoints | ❌ | No tests |
| News ingestion | ❌ | No tests |
| Admin routes | ❌ | No tests |
| Workspace CRUD | ❌ | No tests |
| Market data | ✅ | PASSES |
| WebSocket | ❌ | No tests |
| Rate limiting | ❌ | No tests |

---

## BUILD FORENSICS VERDICT

| Component | Result | Blocking? |
|-----------|--------|-----------|
| Frontend Build | ✅ PASS | No |
| TypeScript | ✅ PASS | No |
| ESLint | ✅ PASS | No |
| KnowledgeHub bundle size | ⚠️ 1.3MB | Performance risk |
| Backend Config | ✅ PASS | No |
| pytest suite | ❌ 35% fail + 18% error | **YES — test suite broken** |
| Test DB isolation | ❌ Production DB used | **YES — critical** |
| pytest-asyncio missing | ❌ | **YES — 3 tests cannot run** |

---

*Phase 3 complete. Evidence: actual npm run build output, npm run lint output, npx tsc --noEmit output, pytest output — all runtime executed.*
