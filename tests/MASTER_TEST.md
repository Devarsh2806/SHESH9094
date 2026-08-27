# SHESH9094 — MASTER TEST & VERIFICATION REGISTRY

## 1. Maintained Automated Suite

Command:

    PYTHONPATH=backend pytest -q

Current baseline:

    43 passed
    2 deselected

### Integration
- tests/integration/test_auth.py
- tests/integration/test_auth_cases.py
- tests/integration/test_db_cases.py

### Security
- tests/security/test_ai_protection.py
- tests/security/test_p0_security.py
- tests/security/test_token_revocation.py

## 2. Future Test Areas

- tests/unit/ — isolated unit coverage
- tests/e2e/ — complete frontend/backend user journeys
- tests/performance/ — load and memory testing

## 3. Historical Evidence

Location:

    tests/reports/historical/

Contains previous:
- security/exploit tests
- authentication tests
- load tests
- memory tests
- execution-proof tests
- dependency audit results
- pytest reports
- previous security/performance evidence

Historical files are evidence/reference only and are NOT the authoritative regression suite.

## 4. Verified Baseline

Last known maintained-suite result:

    43 passed, 2 deselected

Known warnings:
- passlib/crypt deprecation
- google protobuf deprecation
- python-jose datetime.utcnow() deprecation

Warnings are tracked separately from functional failures.

## 5. Important Unproven Areas

The passing regression suite does NOT by itself prove:

- complete frontend/backend integration
- every API endpoint
- production deployment
- production authentication
- production payment processing
- external AI providers
- background workers
- sustained load capacity
- memory behavior
- complete E2E journeys
- disaster recovery
- backup/restore
- production observability
- production secret rotation

These require dedicated verification.

## 6. Rule

Do not create duplicate standalone tests unless they cover a genuinely missing requirement.

The maintained automated suite is the source of truth for regression testing.
Historical material is retained only as audit evidence/reference.
