# SHESH9094 — Test Registry

## 1. Purpose

This document is the single source of truth for the SHESH9094
automated tests, security tests, integration checks, performance
checks, and historical test scripts.

Do not repeatedly recreate tests that are already covered here.

---

## 2. Maintained Automated Test Suite

Location:

    backend/tests/

Current maintained modules:

- test_ai_protection.py
- test_auth.py
- test_auth_cases.py
- test_db_cases.py
- test_p0_security.py
- test_token_revocation.py

Current verified result:

    43 passed
    2 deselected

Command:

    PYTHONPATH=backend pytest -q

---

## 3. Current Automated Coverage

### AI Protection

- Empty input rejection
- Oversized input rejection
- Flashcard count limits
- AI rate-limit module
- Metrics authentication/authorization

### Authentication

- Registration
- Duplicate registration
- Password validation
- Login
- Invalid login
- Current-user profile
- JWT protection
- CORS preflight
- Health endpoint
- CAPTCHA response protection
- Password-reset enumeration protection

### Database

- Database connection probe
- Async CRUD
- Database constraints

### P0 Security

- Payment subscription authentication
- Payment verification requirements
- Webhook signature requirement
- Premium-state protection
- SECRET_KEY validation
- Weak/old JWT rejection
- Database override protection
- SQLite test isolation

### Token Revocation

- Token works before logout
- Logout
- Revoked token rejection
- Fresh login after revocation
- Blacklist wiring
- Blacklist revoke/check
- Expired blacklist cleanup

---

## 4. Intentionally Deselected Tests

Current command reports:

    43/45 tests executed
    2 deselected

The default pytest configuration excludes tests marked:

    integration

Reason:

    Live external API/integration tests should not run as part of
    the default deterministic local regression suite.

Integration tests must be run separately when appropriate.

---

## 5. Historical / Standalone Test Scripts

These files are outside the maintained pytest suite.

### Security / Audit

- backend/phase9a_exploit_tests.py
  - Prompt-injection testing
  - XSS testing
  - JWT replay testing

- backend/test_execution_proof.py
  - Historical execution-proof generation

### Performance

- backend/phase9b_load_test.py
  - Concurrent load testing
  - Auth load
  - AI summarize load
  - AI flashcard load
  - AI assistant load
  - Baseline load
  - Rate-limiter load

- backend/phase9c_memory_test.py
  - RSS/memory behavior testing

### Historical Authentication Scripts

- backend/test_api_endpoints.py
- backend/test_auth_complete.py
- backend/test_auth_flow.py
- backend/test_real_data.py

These are manual/standalone verification scripts and are not part
of the maintained default pytest suite.

### Scratch / Duplicate Tests

- backend/scratch_test_auth.py
- backend/test_auth.py

These appear to be standalone/scratch tests and should not be treated
as the authoritative regression suite.

---

## 6. Current Important Findings

The maintained automated suite currently passes:

    43 passed, 2 deselected

The application has also been manually verified during this audit with:

- IPv6 enabled
- Neon hostname resolving to IPv4
- Neon hostname resolving to IPv6
- IPv4 TCP connectivity to PostgreSQL
- IPv6 TCP connectivity to PostgreSQL
- asyncpg -> Neon PostgreSQL
- SQLAlchemy -> Neon PostgreSQL
- Alembic at head
- Alembic reports no new upgrade operations
- API startup with the project virtual environment
- /api/health returning HTTP 200
- /api/health returning healthy status with DB=true

---

## 7. Known Warnings

The current test run has deprecation warnings involving:

- passlib/crypt
- google protobuf internals
- python-jose datetime.utcnow()

These warnings do not currently cause test failures.

They should be tracked separately from functional failures.

---

## 8. Not Yet Proven

Passing the current suite does NOT prove:

- complete frontend/backend integration
- every API endpoint
- production deployment
- production authentication flow
- production payment provider behavior
- external AI provider behavior
- background worker behavior
- real-world load capacity
- memory behavior under sustained load
- complete end-to-end user journeys
- complete security penetration testing
- disaster recovery
- backup/restore
- production observability
- production secrets/rotation procedures

These require separate verification.

---

## 9. Testing Strategy Going Forward

Do not keep adding duplicate standalone tests.

Priority:

1. Maintain the existing regression/security suite.
2. Fix genuine application failures.
3. Add missing automated tests for important uncovered behavior.
4. Run integration tests separately.
5. Run load testing separately.
6. Run memory testing separately.
7. Perform frontend/backend end-to-end verification.
8. Perform deployment verification.
9. Perform final production security verification.

---

## 10. Last Verified

Environment:

- Python 3.12.10
- Linux
- Project .venv
- asyncpg 0.29.0
- bcrypt 4.0.1
- passlib 1.7.4
- SQLAlchemy 2.0.27
- Alembic 1.13.1
- pytest 8.4.2

Last maintained-suite result:

    43 passed, 2 deselected

This registry should be updated whenever test coverage or verification
status materially changes.
