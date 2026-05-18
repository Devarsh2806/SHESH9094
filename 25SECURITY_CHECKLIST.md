# SHESH9094 — SECURITY CHECKLIST
## Pre-Launch, Pre-Deploy, and Ongoing Security Rules
## Agent: Run This Checklist Before Every Production Deploy

---

## PART 1: CODE SECURITY RULES (Agent Must Follow Always)

### S1 — Authentication
```
✅ All protected routes use Depends(get_current_user)
✅ Admin routes use Depends(require_admin) + AdminProtectionMiddleware
✅ JWTs signed with RS256 or HS256 (never none algorithm)
✅ Access tokens expire in 15 minutes
✅ Refresh tokens stored in httpOnly Secure SameSite=Strict cookies
✅ JWT jti blacklisted in Redis on logout
✅ Rate limit: 5 login attempts → 15 min lockout
✅ Failed login alerts for admin account (devmontu.43@gmail.com)
✅ TOTP 2FA available and enforced for admin
✅ Passwords hashed with bcrypt (cost factor 12 minimum)
✅ HaveIBeenPwned check on registration (warning, not block)
```

### S2 — Input Validation
```
✅ All API inputs validated by Pydantic schemas before service layer
✅ File uploads: magic byte check (not extension), size limit 10MB
✅ URL inputs: allowlist check (no internal IPs for scraper)
✅ SQL: only SQLAlchemy ORM or text() with bound parameters
✅ HTML stored: sanitized with bleach before storage
✅ JSON fields: max depth and size limits applied
✅ String fields: max length enforced at both Pydantic and DB column level
✅ UUID inputs: parsed as uuid.UUID — invalid format → 422 automatic
```

### S3 — Secrets
```
✅ No secrets in source code (truffleHog passes clean)
✅ No secrets in .env committed to git (.gitignore verified)
✅ No secrets in logs (no request/response body logging)
✅ No secrets in error messages returned to client
✅ All secrets accessed via settings.py (Pydantic Settings from env)
✅ Production secrets only in server environment, never in files
✅ API keys rotated every 90 days (calendar reminder set)
```

### S4 — HTTP Security Headers (Nginx config)
```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header Content-Security-Policy "
  default-src 'self';
  script-src 'self' 'nonce-{nonce}';
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com;
  img-src 'self' data: https:;
  connect-src 'self' https://api-inference.huggingface.co wss://shesh9094.com;
  frame-ancestors 'none';
" always;
```

### S5 — Admin Security (Non-Negotiable)
```
✅ AdminProtectionMiddleware in main.py checks email BEFORE routing
✅ require_admin dependency checks AGAIN inside admin routes (double check)
✅ Admin actions logged to admin_audit_log (INSERT-only DB role)
✅ Admin JWT scope separate from user scope
✅ Mandatory TOTP on every admin login (no remember-device)
✅ IP allowlist option available in admin panel
✅ Failed admin login → immediate email alert to devmontu.43@gmail.com
✅ Admin session timeout: 30 minutes idle
✅ All admin route responses include X-Admin-Action: true header for monitoring
```

### S6 — CORS
```python
# ALLOWED_ORIGINS must NEVER include wildcard in production
ALLOWED_ORIGINS = [
    "https://shesh9094.com",
    "https://www.shesh9094.com",
]
# Development only:
if settings.APP_ENV == "development":
    ALLOWED_ORIGINS.append("http://localhost:5173")

# Never:
# allow_origins=["*"]
# allow_origins=["https://*.example.com"]  # wildcard subdomains also risky
```

---

## PART 2: PRE-DEPLOY SECURITY CHECKLIST

Run before every production deployment:

### Static Analysis (SAST)
```bash
# Python — run from backend/
bandit -r app/ -ll --format json -o security_reports/bandit.json
# Review: any MEDIUM or HIGH findings must be fixed before deploy
# Exception: B101 (assert statements in tests) — mark as nosec

# JavaScript/TypeScript — run from frontend/
npm run lint
npx tsc --noEmit
# Zero TypeScript errors required before deploy

# Secret scanning — run from project root
trufflehog git file://. --only-verified --json > security_reports/secrets.json
# Zero verified secrets found = safe to deploy
```

### Dependency Scanning
```bash
# Python dependencies
pip-audit --format json -o security_reports/pip_audit.json
# Or:
safety check --full-report

# Node dependencies
npm audit --json > security_reports/npm_audit.json
npm audit --audit-level=high  # fails if any HIGH or CRITICAL found

# Action for HIGH/CRITICAL:
# 1. npm update [package] to patch version
# 2. If no patch: add to package.json resolutions override
# 3. If cannot fix: document as accepted risk with date and reason
```

### Dynamic Analysis (DAST) — Weekly
```bash
# OWASP ZAP baseline scan
docker run -t owasp/zap2docker-stable zap-baseline.py \
  -t https://staging.shesh9094.com \
  -J security_reports/zap_report.json

# Findings severity guide:
# HIGH:   Must fix before deploy (no exceptions)
# MEDIUM: Fix within 48 hours of deploy
# LOW:    Fix within 2 weeks
# INFO:   Review and document
```

### SSL/TLS Verification
```bash
# Check SSL rating (target: A+)
curl https://www.ssllabs.com/ssltest/analyze.html?d=shesh9094.com

# Verify certificate expiry (alert if < 30 days)
echo | openssl s_client -connect shesh9094.com:443 2>/dev/null | \
  openssl x509 -noout -dates

# Cloudflare handles renewal automatically via Let's Encrypt
# But verify it hasn't expired!
```

---

## PART 3: SECURITY MONITORING (Ongoing)

### What to Monitor Daily
```
Sentry errors → any new 5xx errors, especially in auth module
UptimeRobot  → API /health endpoint (alert if down > 1 minute)
Admin panel  → Failed login attempts section
Nginx logs   → Unusual traffic patterns (high 404 rate, repeated IPs)
Redis        → Memory usage (alert if > 80% of limit)
```

### Incident Response Checklist
```
If credentials compromised:
  □ Immediately rotate the affected key/secret
  □ Invalidate all active sessions: flush Redis DB 0 jti_blacklist set
  □ Check admin_audit_log for any unauthorized actions
  □ Check article_read_events and feature_usage_logs for data access
  □ Notify affected users if their data was accessed
  □ Update .env.production on server
  □ Redeploy immediately

If admin account compromised:
  □ Run: python scripts/reset_admin_password.py
  □ Immediately disable all active sessions for admin
  □ Review admin_audit_log for all actions in last 24h
  □ Enable IP allowlist for /admin routes
  □ Change TOTP secret (re-scan QR code)
  □ Document incident with timeline

If database breach suspected:
  □ Take server offline immediately
  □ Export all logs
  □ Contact hosting provider security team
  □ Notify users within 72 hours (GDPR/PDPB requirement)
  □ File FIR if criminal activity suspected
```

### Rate Limit Thresholds (configured in slowapi)
```python
# backend/app/dependencies.py
limits = {
    "/auth/login":              "5/minute",
    "/auth/register":           "10/minute",
    "/auth/forgot-password":    "3/minute",
    "/auth/2fa/verify":         "5/minute",
    "/api/v1/ai/summarize":     "50/hour (free), unlimited (paid)",
    "/api/v1/ai/translate":     "30/hour (free), unlimited (paid)",
    "/api/v1/ai/chat":          "20/hour (free), unlimited (paid)",
    "/api/v1/admin/*":          "1000/hour",
    "global_default":           "500/hour per authenticated user",
    "public_default":           "20/hour per IP",
}
# Alert to Sentry when any limit is hit more than 100 times/hour
# (indicates potential attack or bug)
```

---

## PART 4: DATA PRIVACY CHECKLIST

### GDPR / PDPB Compliance
```
✅ Privacy Policy published at shesh9094.com/privacy
✅ Terms of Service published at shesh9094.com/terms
✅ Cookie consent banner for EU users
✅ Data export: POST /api/v1/users/me/export (zip in 24h)
✅ Account deletion: soft delete + 14 day grace + hard delete cascade
✅ User data not sent to third parties (no ad trackers, no analytics SDKs)
✅ HuggingFace API: only article text sent (no user PII)
✅ Federated learning: raw behavior never leaves device
✅ Logs: no PII logged (email replaced with user_id in logs)
✅ Backups: encrypted with AES-256 before upload to R2
✅ Data retention: article_read_events deleted after 1 year
✅ Right to erasure: account deletion removes all personal data within 14 days
```

### What Data Is Collected (Must Match Privacy Policy)
```
Required for operation:
  Email address, hashed password
  Country, language, theme preference
  Reading history (for personalization — device-only via federated learning)
  Notes and workspace content (user-generated, encrypted in transit)

Optional (user controls in Settings → Privacy):
  Anonymous usage analytics (feature usage counts — no content)
  Reading streak data

Never collected:
  Date of birth (only age)
  Phone number (unless provided for SMS 2FA — optional)
  Financial information (handled by Razorpay/Stripe, never stored by us)
  Biometric data (WebAuthn key stored as public key only)
  Location beyond country-level preference
```
