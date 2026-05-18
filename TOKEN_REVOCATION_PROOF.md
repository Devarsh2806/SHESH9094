# TOKEN_REVOCATION_PROOF.md — SHESH9094 P0-3 Runtime Proof

## Status: ✅ IMPLEMENTED + VERIFIED

---

## What Was Missing

No logout endpoint existed. Issued JWTs were valid until natural expiry (7 days). A stolen token could not be invalidated.

---

## Implementation

### New files

| File | Purpose |
|---|---|
| `backend/app/core/token_blacklist.py` | In-memory SHA-256 blacklist with TTL auto-cleanup |
| `backend/tests/test_token_revocation.py` | 7 runtime proof tests |

### Modified files

| File | Change |
|---|---|
| `backend/app/api/deps.py` | Check blacklist before every JWT decode |
| `backend/app/api/auth/routes.py` | Added `POST /auth/logout` endpoint |

### Architecture

```
POST /auth/logout
  → JWT decoded to extract 'exp' claim
  → SHA-256(raw_token) stored in TokenBlacklist with TTL = token's natural exp
  → 200 {"revoked": true}

GET /api/auth/me (with revoked token)
  → deps.py checks blacklist.is_revoked(token)
  → True → 401 Unauthorized (before decode even runs)
```

**Why SHA-256 hash?** Never store raw JWT strings in memory — they are bearer credentials. We store `sha256(token)` instead — cryptographically one-way.

**Why in-memory?** Redis is not available on free-tier deployment. Single-process in-memory is correct for Render/Railway free tier. Multi-process deployments upgrade to Redis SET.

**Memory safety:** Entries auto-expire when token's natural JWT `exp` passes. Cleanup runs every 5 minutes. Zero unbounded growth.

---

## Runtime Proof

### Test sequence (all in-memory SQLite, no production DB contact)

```
tests/test_token_revocation.py::test_token_works_before_logout              PASSED
tests/test_token_revocation.py::test_logout_returns_success                 PASSED
tests/test_token_revocation.py::test_revoked_token_rejected                 PASSED
tests/test_token_revocation.py::test_fresh_login_still_works_after_revocation PASSED
tests/test_token_revocation.py::test_blacklist_module_is_wired              PASSED
tests/test_token_revocation.py::test_blacklist_revoke_and_check             PASSED
tests/test_token_revocation.py::test_expired_token_auto_removed_from_blacklist PASSED
```

### Step-by-step trace

**Step 1 — Login → get token**

```
POST /api/auth/register → 201
access_token = "eyJ..."
```

**Step 2 — Use token → works**

```
GET /api/auth/me  Authorization: Bearer eyJ...
→ 200 {"email": "revoke_xxx@test-domain.shesh9094.ai", ...}
```

**Step 3 — Logout → token revoked**

```
POST /api/auth/logout  Authorization: Bearer eyJ...
→ 200 {"success": true, "revoked": true, "message": "Session terminated..."}
```

**Step 4 — Reuse old token → 401**

```
GET /api/auth/me  Authorization: Bearer eyJ...  (same token as step 2)
→ 401 Unauthorized
{"error": "Could not validate credentials"}
```

**Step 5 — Fresh login still works**

```
POST /api/auth/login (same credentials)
→ 200, new_token = "eyJ...different..."
GET /api/auth/me with new_token → 200 ✅
```

### Unit proof: blacklist store

```python
bl = TokenBlacklist()
bl.is_revoked("token") → False   ✅
bl.revoke("token", future_exp)
bl.is_revoked("token") → True    ✅
bl.revoked_count → 1             ✅

# Expired entry auto-cleanup
bl.revoke("old", past_exp)
bl.is_revoked("old") → False     ✅  (auto-cleaned)
bl.revoked_count → 0             ✅
```

---

## Full Suite After Change

```
33 passed, 2 deselected, 4 warnings in 2.99s
exit code: 0
```
