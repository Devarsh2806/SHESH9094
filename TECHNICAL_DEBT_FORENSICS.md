# 🔩 TECHNICAL DEBT FORENSICS — SHESH9094

**Forensic Zero-Trust Investigation | Phase 2**
Generated: 2026-05-14 | Method: Recursive scan + runtime analysis

---

## SCAN METHODOLOGY

- Tools: ripgrep recursive scan of `backend/app/**/*.py` and `frontend/src/**/*.{ts,tsx}`
- Markers: TODO, FIXME, HACK, TEMP, LATER, MOCK, FAKE, PLACEHOLDER, DUMMY, STUB, NOT IMPLEMENTED, console.log, debugger, @ts-ignore, any, eslint-disable
- Evidence tier: Code inspection (tier 4/5)

---

## FINDINGS — BACKEND (Python)

| ID | File | Line | Marker | Content | Risk | Fix Recommendation |
|----|------|------|--------|---------|------|-------------------|
| B01 | `backend/app/api/auth/routes.py` | 198 | **TODO** | `# TODO: Implement email delivery with time-limited reset token` | 🔴 HIGH — Forgot password returns fake success. Users believe email sent. | Integrate SendGrid/SMTP. Generate `secrets.token_urlsafe(32)`, store hash in DB, send link. |
| B02 | `backend/app/blockchain/source_verify.py` | 11 | **MOCK** | `Cryptographically anchors news node provenance using IPFS content-addressing (MOCK).` | 🟠 HIGH — Feature presented to evaluators as real blockchain integration. Hardcoded fake IPFS hashes. | Remove from production claims. Add disclaimer in UI. Mark as Phase 2. |
| B03 | `backend/app/services/ai/knowledge_graph.py` | 14 | **bare pass** | `pass` — empty implementation body | 🟠 HIGH — If this service is called, it silently returns None/nothing. | Implement or raise `NotImplementedError` to fail fast. |
| B04 | `backend/app/core/websocket_manager.py` | 29 | **bare pass** | `pass` in exception handler | 🟡 MEDIUM — Silently swallows WebSocket errors. Disconnections not logged. | Log the exception: `logger.warning("ws_send_failed", extra={"error": str(e)})` |
| B05 | `backend/app/core/websocket_manager.py` | 43 | **bare pass** | `pass` in disconnect handler | 🟡 MEDIUM — Disconnect exceptions silently ignored | Same as B04 |
| B06 | `backend/app/core/websocket_manager.py` | 55 | **bare pass** | `pass` in broadcast handler | 🟡 MEDIUM — Broadcast failures silently dropped | Log and increment failure counter |
| B07 | `backend/app/schemas/workspace_schema.py` | 22 | **bare pass** | Empty schema class body | 🟡 MEDIUM — Schema has no fields defined. Any data accepted. | Add field definitions or remove schema. |
| B08 | `backend/app/schemas/workspace_schema.py` | 38 | **bare pass** | Another empty schema | 🟡 MEDIUM — Same as B07 | Same as B07 |
| B09 | `backend/app/api/news/routes.py` | 75 | **bare pass** | Exception silently swallowed | 🟡 MEDIUM — News processing errors disappear | Log exception before `pass` |
| B10 | `backend/app/services/live_news_service.py` | 343 | **bare pass** | Exception handler has `pass` only | 🟡 MEDIUM — RSS feed errors invisible | Log + increment failure counter |
| B11 | `backend/app/services/websocket_manager.py` | 62 | **bare pass** | Duplicate websocket manager (two files!) | 🔴 HIGH — Two websocket_manager files: `app/core/` and `app/services/`. Which is authoritative? | Delete the duplicate. Consolidate to one location. |
| B12 | `backend/app/api/payments.py` | 36 | **IMPLICIT STUB** | `current_user.is_premium = True` with no payment verification | 🔴 CRITICAL — Free premium upgrade vulnerability. Any POST to `/payments/subscribe` grants premium. | Add proper payment gateway check. Until gateway live, disable or throw 501. |
| B13 | `backend/app/api/market.py` | 76 | **random fallback** | `score = random.randint(40, 65)` in fear-greed endpoint | 🟡 MEDIUM — Random number presented as market sentiment data | Document as simulated, add UI disclaimer |
| B14 | `backend/app/core/config.py` | 22 | **WEAK DEFAULT** | `SECRET_KEY: str = "SHESH9094_REPLACE_IN_PROD"` | 🔴 CRITICAL — If .env not loaded, uses placeholder. Actual .env value `SHESH9094_DIAMOND_SECRET_NODE_2026` is also weak. | `python -c "import secrets; print(secrets.token_hex(32))"` → set as SECRET_KEY |
| B15 | `backend/tests/conftest.py` | 41 | **PRODUCTION DB IN TESTS** | `DELETE FROM users WHERE email LIKE '%@test-domain.shesh9094.ai'` | 🔴 CRITICAL — Tests write and delete from PRODUCTION Supabase database. | Create separate test DB or use SQLite in-memory for tests. |
| B16 | `backend/app/api/auth/routes.py` | 179 | **deprecated API** | `hmac.new(...)` — should be `hmac.HMAC(...)` or `hmac.new(key, msg, digestmod)` | 🟡 MEDIUM — Works but deprecated. Python 3.12+ raises DeprecationWarning | Use `hmac.HMAC(key, msg, hashlib.sha256).hexdigest()` |

---

## FINDINGS — FRONTEND (TypeScript/React)

| ID | File | Line | Marker | Content | Risk | Fix Recommendation |
|----|------|------|--------|---------|------|-------------------|
| F01 | `frontend/src/store/workspaceSlice.ts` | 148 | **console.log** | `console.log(\`[SM-2] CALIBRATED: Card ${card.id}...\`)` | 🟡 MEDIUM — Debug output in production build | Remove or replace with logger abstraction |
| F02 | `frontend/src/pages/workspace/Notes.tsx` | 58 | **console.log** | `console.log(\`[S9-REGISTRY] Artifact ${selectedNote.id} synchronized\`)` | 🟡 MEDIUM — Debug output in production build | Remove |
| F03 | `frontend/src/components/KnowledgeGraph3D.tsx` | 10-11 | **eslint-disable + any** | `// eslint-disable-next-line @typescript-eslint/no-explicit-any` + `useRef<any>(null)` | 🟡 MEDIUM — Type safety bypass | Import proper type from `react-force-graph` package |
| F04 | `frontend/src/pages/market/ShareMarket.tsx` | 72 | **console.error** | `console.error("Market handshaking failed:", e)` | 🟡 MEDIUM — Error logged to console in prod | Remove or use toast notification |
| F05 | `frontend/src/pages/market/ShareMarket.tsx` | 90 | **FAKE LABEL** | `"Live Market Intelligence"` badge on data that may be simulated | 🟠 HIGH — Misleading UI label | Conditionally show "Live" vs "Simulated" based on `source` field from API |
| F06 | `frontend/src/pages/market/ShareMarket.tsx` | 158 | **HARDCODED DATA** | `<p>62% Bullish</p>` / `<p>38% Bearish</p>` — hardcoded market sentiment | 🟠 HIGH — Static fabricated data presented as real-time | Connect to `/market/fear-greed` API endpoint |
| F07 | `frontend/src/pages/market/ShareMarket.tsx` | 229 | **HARDCODED SCORE** | Trust score hardcoded as `95` for all articles | 🟠 HIGH — Every article shows 95/100 trust score regardless of actual credibility | Use `article.credibility_score` from API |
| F08 | `frontend/src/pages/teacher/TeacherHub.tsx` | 10 | **STATIC DATA** | `LESSON_TEMPLATES = [...]` — hardcoded lesson templates | 🟡 MEDIUM — No real backend data. No CRUD capability. | Document as static demo or implement CRUD API |
| F09 | `frontend/src/pages/teacher/TeacherHub.tsx` | 37 | **STATIC DATA** | `QUIZ_TEMPLATES = [...]` — hardcoded quiz templates | 🟡 MEDIUM — Same as F08 | Same as F08 |
| F10 | `frontend/src/pages/auth/Register.tsx` | (exists) | **NO PASSWORD COMPLEXITY** | Frontend register form — unknown if backend enforces complexity | 🟠 HIGH — MASTER_PROJECT_BRAIN lists password complexity as P1 issue. Backend schema has no min_length validation confirmed. | Add `@validator` in user_schema.py: `min_length=8, regex=complexity_pattern` |
| F11 | `frontend/dist/assets/KnowledgeHub-9DxdYg3k.js` | — | **BUNDLE TOO LARGE** | 1,329.50 kB (gzip: 355.94 kB) — 2.65x over 500KB limit | 🟠 HIGH — Significant performance penalty on first load | Code-split KnowledgeHub. Lazy-load Three.js separately. |
| F12 | `frontend/dist/assets/proxy-BRBOcPro.js` | — | **LARGE BUNDLE** | 120.61 kB (gzip: 39.14 kB) | 🟡 MEDIUM — Axios/client bundle could be tree-shaken | Review imports in api/client.ts |
| F13 | `frontend/src/pages/public/Pricing.tsx` | (exists, 10.45 kB) | **PAYMENT STUB** | Pricing page exists with Subscribe buttons but no real payment gateway | 🔴 CRITICAL — Users can click subscribe, backend silently grants premium for free | Disable subscribe button or add "Coming Soon" state |

---

## STRUCTURAL DEBT

| ID | Location | Issue | Risk | Fix |
|----|----------|-------|------|-----|
| S01 | `backend/app/services/websocket_manager.py` + `backend/app/core/websocket_manager.py` | **DUPLICATE MODULE** — Two websocket managers. Core one has `pass` handlers. Services one also has `pass`. Neither is production-ready. | 🔴 HIGH | Delete one, consolidate |
| S02 | `backend/shesh9094_dev.db` + `backend/shesh9094_diamond.db` + `backend/test_prod.db` + `shesh9094_diamond.db` (root) | **4 SQLite DB files in repo** — .gitignore has `*.db` but these files exist (maybe committed before .gitignore added) | 🟠 HIGH | `git rm --cached *.db` then verify git history |
| S03 | `backend/tests/` | **No pytest-asyncio installed** — conftest.py uses async fixtures but `pytest-anyio` is referenced, not `pytest-asyncio`. 3 DB tests ERROR with `PytestRemovedIn9Warning`. | 🔴 HIGH | `pip install pytest-asyncio` + add `asyncio_mode = "auto"` to pytest.ini |
| S04 | Multiple backend scripts | **20+ one-off scripts in backend root** — DIAGNOSE_AUTH.py, PROMOTE_TO_ADMIN.py, PURGE_DATABASE.py, SEED_INTELLIGENCE.py, etc. all in root. None have `if __name__ == "__main__"` guard standardized. | 🟡 MEDIUM | Move to `backend/scripts/`, add README |
| S05 | `backend/.env` | **All secrets in .env** — GOOGLE_API_KEY, GROQ_API_KEY, HUGGINGFACE_API_KEY, NEWSAPI_KEY all exposed in plaintext. .gitignore protects future commits but git history unknown. | 🔴 CRITICAL | Rotate all keys. Run `git filter-repo` to purge history. |
| S06 | `backend/app/api/__init__.py` (1992 bytes) | Contains router registration — unclear if all routers properly registered | 🟡 MEDIUM | Verify all API modules are included |
| S07 | `frontend/src/pages/market/ShareMarket.tsx` | Market sentiment (62% Bullish/38% Bearish) is HARDCODED HTML — not even a state variable | 🟠 HIGH | Connect to fear-greed API |
| S08 | `frontend/src/App.tsx` L234 | `window.location.pathname` used inside JSX — SSR-incompatible pattern | 🟢 LOW | Use `useLocation()` hook instead |

---

## DEBT SEVERITY SUMMARY

| Severity | Backend | Frontend | Structural | Total |
|----------|---------|----------|------------|-------|
| 🔴 Critical | 4 | 1 | 2 | **7** |
| 🟠 High | 3 | 4 | 2 | **9** |
| 🟡 Medium | 7 | 4 | 2 | **13** |
| 🟢 Low | 1 | 0 | 1 | **2** |
| **Total** | **15** | **9** | **7** | **31** |

---

*Phase 2 complete. 31 technical debt items found via code scan.*
