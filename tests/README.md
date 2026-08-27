# SHESH9094 Test Architecture

## Maintained automated suite

Run from project root:

    source .venv/bin/activate
    PYTHONPATH=backend pytest -q

## Test categories

- `integration/` — authentication, database, and application integration tests
- `security/` — AI protection, P0 security, and token revocation tests
- `unit/` — future isolated unit tests
- `e2e/` — future complete user-flow tests
- `performance/` — future load and memory tests
- `reports/historical/` — historical test reports only

## Current baseline

43 passed, 2 deselected.

The default suite excludes tests marked `integration` according to
the project pytest configuration.

Historical standalone scripts are not part of the maintained default suite.
