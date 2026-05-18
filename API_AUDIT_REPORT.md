# 🔌 SHESH9094 — API AUDIT REPORT

**Complete API Surface Security and Schema Validation**
Generated: 2026-05-14 | Auditor: SDET / API Security Engineer

---

## AUTHENTICATION ENDPOINTS

### POST /api/auth/register

| Check | Result | Notes |
|-------|--------|-------|
| Request schema validation | ✅ Pass | Pydantic UserCreate validates email + password |
| Duplicate email check | ✅ Pass | SELECT before INSERT; IntegrityError caught |
| Password hashing | ✅ Pass | bcrypt via passlib |
| Response schema | ✅ Pass | Returns Token {access_token, token_type, user} |
| Rate limiting | ✅ Pass | 5/min per IP |
| CSRF protection | ✅ N/A | JWT-based, no cookies |
| SQL injection | ✅ Mitigated | ORM parameterization |
| Missing required fields | ✅ Pass | 422 Validation error |
| Invalid email format | ✅ Pass | Pydantic email validator |
| Weak password check | ❌ Fail | No minimum length / complexity requirement on backend |
| Email verification | ❌ Fail | User is active immediately without email verification |

### POST /api/auth/login

| Check | Result | Notes |
|-------|--------|-------|
| Accepts form-encoded | ✅ Pass | OAuth2PasswordRequestForm |
| Invalid credentials | ✅ Pass | Unified 401 (prevents email enumeration) |
| Account deactivated | ✅ Pass | 403 for inactive non-super-admin |
| Rate limiting | ✅ Pass | 10/min per IP |
| JWT expiry (7 days) | ⚠️ Long | 10080 minutes — acceptable for student platform |
| No refresh token | ⚠️ Missing | JWT cannot be refreshed; only re-login |
| No logout endpoint | ⚠️ Missing | Token cannot be server-side invalidated |

### GET /api/auth/me

| Check | Result | Notes |
|-------|--------|-------|
| Bearer token required | ✅ Pass | 401 if no token |
| Invalid token | ✅ Pass | JWTError → 401 |
| Expired token | ✅ Pass | JWTError → 401 |
| User not found (deleted after login) | ✅ Pass | 401 |

### POST /api/auth/forgot-password

| Check | Result | Notes |
|-------|--------|-------|
| Returns success | ✅ Pass | Consistent response (anti-enumeration) |
| Actually sends email | ❌ FAIL | **No email delivery — completely stubbed** |
| Generates reset token | ❌ FAIL | No token created |

---

## NEWS ENDPOINTS

### GET /api/news/live

| Check | Result | Notes |
|-------|--------|-------|
| No auth required | ℹ️ By design | Public endpoint |
| `limit` parameter bounded | ✅ Pass | `le=60` enforced |
| Country code injection | ✅ Pass | RSS URL built with sanitized param |
| Translation error handling | ✅ Pass | `try/except pass` on translation failure |
| Graceful fallback on RSS failure | ✅ Pass | Returns empty articles + error message |
| SSRF via country parameter | ⚠️ Risk | Country code used to select feed URL — need whitelist validation |

### GET /api/news/search

| Check | Result | Notes |
|-------|--------|-------|
| SQL injection | ✅ Mitigated | ORM ILIKE parameterized |
| Max query length | ❌ Missing | No max_length on `q` parameter |
| Empty query | ✅ Pass | Returns empty results |
| Large result sets | ⚠️ Risk | LIMIT 20 hardcoded — not configurable via params |

### POST /api/news/process/{article_id}

| Check | Result | Notes |
|-------|--------|-------|
| Auth required | ✅ Fixed | Auth now required (was missing) |
| Article not found | ✅ Pass | 404 |
| AI service failure | ⚠️ Partial | Unhandled if AI returns unexpected format |

---

## WORKSPACE ENDPOINTS

### GET/POST /api/workspace/bookmarks/

| Check | Result | Notes |
|-------|--------|-------|
| Auth required | ✅ Pass | get_current_user |
| Duplicate bookmark | ✅ Pass | 400 if already bookmarked |
| Wrong article ID | ⚠️ Risk | No check if article_id exists before creating bookmark |
| User isolation | ✅ Pass | WHERE user_id = current_user.id |

### GET/POST/PATCH /api/workspace/notes/

| Check | Result | Notes |
|-------|--------|-------|
| Auth required | ✅ Pass | |
| User isolation | ✅ Pass | |
| Content length limit | ❌ Missing | No max content length on notes |
| XSS in content | ⚠️ Risk | Backend stores raw HTML/Markdown — frontend must sanitize |

---

## PAYMENT ENDPOINTS

### POST /api/payments/subscribe

| Check | Result | Notes |
|-------|--------|-------|
| Auth required | ✅ Pass | |
| Tier validation | ✅ Pass | Whitelist check |
| Real payment processing | ❌ CRITICAL | **No payment gateway — directly sets is_premium=True** |
| Idempotency | ❌ Missing | No transaction ID deduplication |
| Receipt generation | ❌ Missing | Only fake transaction ID |

### GET /api/payments/metrics

| Check | Result | Notes |
|-------|--------|-------|
| Auth required | ✅ Pass | |
| Admin-only restriction | ❌ Missing | Any authenticated user can see user counts and simulated MRR |
| Simulated MRR exposure | 🔴 Issue | Exposes `simulated_mrr` and user counts to all users |

---

## ADMIN ENDPOINTS

### GET /api/admin/stats

| Check | Result | Notes |
|-------|--------|-------|
| Admin auth required | ✅ Pass | get_current_admin |
| SQL queries efficient | ✅ Pass | COUNT queries with proper WHERE clauses |

### PATCH /api/admin/users/{id}

| Check | Result | Notes |
|-------|--------|-------|
| Super admin protection | ✅ Pass | guard_super_admin_field_change called |
| Self-deactivation protection | ✅ Pass | |
| Self-demotion protection | ✅ Pass | |
| Only super admin grants super admin | ✅ Pass | Checked before update |
| Audit log | ✅ Pass | logger.info with changes |

### DELETE /api/admin/users/{id}

| Check | Result | Notes |
|-------|--------|-------|
| Super admin protection | ✅ Pass | guard_super_admin_target called |
| Self-delete protection | ✅ Pass | |
| Cascading deletes | ✅ Pass | ON DELETE CASCADE in schema |
| Soft delete | ❌ Missing | Hard delete — data unrecoverable |

### POST /api/admin/users/{id}/make-admin

| Check | Result | Notes |
|-------|--------|-------|
| Auth restriction | ✅ Fixed | Now requires super admin (was any admin) |
| Audit log | ✅ Pass | |

---

## AI ENDPOINTS

### POST /api/ai/summarize

| Check | Result | Notes |
|-------|--------|-------|
| Auth required | ✅ Pass | |
| Rate limiting | ❌ Missing | No rate limit on AI calls — cost attack vector |
| Large article handling | ⚠️ Risk | No max content length check |
| API failure graceful | ⚠️ Partial | Depends on ai_service.py error handling |

### POST /api/ai/translate

| Check | Result | Notes |
|-------|--------|-------|
| Auth required | ✅ Pass | |
| Rate limiting | ❌ Missing | |
| Supported languages validation | ⚠️ Partial | No whitelist of supported target languages |

---

## CRITICAL API ISSUES SUMMARY

| Priority | Issue | Endpoint | Fix |
|----------|-------|---------|-----|
| 🔴 P1 | Payment bypass — no real payment | POST /payments/subscribe | Integrate Razorpay/Stripe |
| 🔴 P1 | Forgot password is no-op | POST /auth/forgot-password | Implement email delivery |
| 🟠 P2 | No rate limiting on AI endpoints | POST /ai/* | Add slowapi rate limits |
| 🟠 P2 | No password complexity on backend | POST /auth/register | Add min_length + complexity validator |
| 🟠 P2 | metrics open to all users | GET /payments/metrics | Restrict to admin |
| 🟡 P3 | No note content length limit | POST /workspace/notes/ | Add max_length |
| 🟡 P3 | No search query max_length | GET /news/search | Add Query(..., max_length=200) |
| 🟡 P3 | Soft delete not implemented | DELETE /admin/users/ | Add is_deleted flag |

*End of API_AUDIT_REPORT.md*
