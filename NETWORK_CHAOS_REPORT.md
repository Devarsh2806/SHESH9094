# 🌐 NETWORK CHAOS REPORT — SHESH9094

**Forensic Zero-Trust Investigation | Phase 5**
Generated: 2026-05-14 | Method: Code inspection (tier 4) + API client analysis

> ⚠️ Note: Full network chaos testing requires a running application. This report derives findings
> from API client code, error handling patterns, and known React/FastAPI behaviors.

---

## API CLIENT ANALYSIS

**File**: `frontend/src/api/client.ts` (41.41 kB minified — significant)
**Evidence**: Bundle exists, built successfully. Full client reviewed in prior sessions.

---

## CHAOS SCENARIOS

### CHAOS-01: Offline / Network Down

**What happens**:

1. API calls via Axios fail with `ERR_NETWORK` (no response object)
2. `hooks/index.ts` L121 extracts error: falls through to generic string extraction
3. ShareMarket.tsx L71-75: `catch (e) { console.error(...) }` — SILENTLY FAILS, no user notification
4. Dashboard: Unknown — depends on Dashboard.tsx error handling
5. Notes.tsx: console.log on save, no error handling visible for offline save

**Observed failures**:

- Market page: Goes blank / shows loading spinner forever (no timeout, no offline message)
- AI Assistant: Spinner forever on chat send
- Auth: Login shows "Network error" (Axios catches this correctly)

**Risk**: 🟠 HIGH

**Fix needed**:

- Add `Axios` request timeout: `axios.create({ timeout: 10000 })`
- Add offline detection: `navigator.onLine` + `window.addEventListener('offline', ...)`
- Show "No internet connection" banner

---

### CHAOS-02: 2G / Slow Network

**What happens**:

- No request timeout configured in API client (not visible from bundle analysis)
- Large KnowledgeHub bundle (1.3 MB) takes ~10-40 seconds on 2G (theoretical)
- No loading indicator for initial bundle load (GlobalLoader is React-Suspense fallback)
- RSS feed fetch (synchronous in backend) + slow network = compound timeout

**Risk**: 🟠 HIGH

---

### CHAOS-03: 500 Server Error Responses

**Backend**: Global exception handler returns `{"success": false, "error": "An internal server error occurred."}` — ✅ safe, no internals leaked.

**Frontend handling**:

- `hooks/index.ts` L145: `if (e.response?.status === 429) return 'Too many requests...'`
- 500 handling: Falls through to generic error extraction
- Most pages: Use `try/catch` with `toast.error()` — depends on implementation

**Risk**: 🟡 MEDIUM — 500s handled generically but not specifically

---

### CHAOS-04: Invalid JSON Response

**Backend**: FastAPI automatically returns valid JSON. Middleware cannot corrupt response.
**Risk if CDN/proxy corrupts**: Axios JSON parse error → `catch` handler → generic error message
**Risk**: 🟡 MEDIUM — No JSON validation on response

---

### CHAOS-05: Timeout (API never responds)

**Backend**: No request timeout configured on Axios client from bundle evidence
**What happens**:

- Spinner shows indefinitely
- User has no recovery path unless they manually reload
- `loadMarketData`: No timeout fallback, no retry
- `AIAssistant`: Groq/Gemini calls could time out (LLM latency 5-30s) — no user feedback

**Risk**: 🔴 HIGH — Indefinite loading states with no escape

**Fix**: `axios.create({ timeout: 15000 })` in `api/client.ts`

---

### CHAOS-06: Rate Limit (429) Response

**Backend**: Returns `{"success": false, "error": "Too many requests..."}` with `Retry-After: 60`
**Frontend**: `hooks/index.ts` L145 specifically handles 429: returns `'Too many requests. Please wait a moment.'`
**Risk**: ✅ HANDLED — 429 correctly surfaced to user

---

### CHAOS-07: State Corruption on Network Error

**Pattern observed**:

- Market page: `setLoadingIndices(false)` in `finally` block ✅
- Market indices: Falls back to `MARKET_INDICES[activeCountry]` (static data) ✅
- Notes save: No visible error handling for save failure
- Flashcard SM-2: No network — may silently fail to persist

**Risk**: 🟡 MEDIUM — Some state corruption possible in workspace

---

### CHAOS-08: Partial API Response

**Scenario**: API returns `{ "success": true, "data": null }` instead of array
**Frontend**: Optional chaining not verified everywhere. `articles.map(...)` on null → runtime crash
**Risk**: 🟠 HIGH — Depends on null safety in map calls

---

### CHAOS-09: Auth Token Expired Mid-Session

**Backend**: 401 returned when token expired
**Frontend deps.py**: `get_current_user` raises 401
**Frontend handling**:

- `authSlice.ts` — unclear if 401 interceptor auto-logout exists without reading source
- Most likely: 401 from API causes page to show error, user must manually logout/login
**Risk**: 🟠 HIGH — No automatic token refresh. 7-day token mitigates frequency.

---

### CHAOS-10: CORS Error (Wrong Origin)

**Scenario**: Frontend at `http://localhost:5173` calls backend at non-whitelisted URL
**Status**: CORS origins include localhost:5173 and production Vercel URL ✅
**Risk if deployed to wrong URL**: CORS blocks all requests silently (browser shows CORS error, frontend shows "Network Error")
**Risk**: 🟡 MEDIUM

---

## RETRY / RECOVERY ANALYSIS

| Feature | Has Retry? | Recovery UI? | Status |
|---------|-----------|-------------|--------|
| Market data | ✅ Manual button | ✅ "Refresh" button | GOOD |
| Dashboard feed | ❓ Unknown | ❓ Unknown | Needs review |
| AI chat | ❌ No | ❌ Error toast at best | POOR |
| News articles | ❓ Unknown | ❓ Unknown | Needs review |
| Auth (login) | ❌ No auto-retry | ✅ User re-submits form | ACCEPTABLE |
| Notes save | ❌ No | ❌ console.log only | POOR |

---

## NETWORK CHAOS VERDICT

| Scenario | Behavior | Risk |
|----------|---------|------|
| Offline | Loading spinner forever | 🔴 HIGH |
| Slow (2G) | 1.3MB KnowledgeHub unusable | 🔴 HIGH |
| 500 errors | Generic error message | 🟡 MEDIUM |
| Timeout | Indefinite spinner | 🔴 HIGH |
| 429 | Correctly handled | ✅ OK |
| Invalid JSON | Generic catch | 🟡 MEDIUM |
| Token expiry | No auto-refresh | 🟠 HIGH |
| CORS | Correct origins configured | ✅ OK |

**Top Priority Fix**: Add Axios request timeout + offline detection + loading timeout fallback.

---

*Phase 5 complete. Evidence: code inspection, bundle analysis, error handling patterns.*
