# JWT_HARDENING.md — SHESH9094 P0-2 Runtime Proof

## Status: ✅ FIXED + VERIFIED

---

## What Was Broken

Original codebase shipped with a hardcoded weak secret:

```python
# OLD (INSECURE — committed in plain sight)
SECRET_KEY = "SHESH9094_DIAMOND_SECRET_NODE_2026"
```

This is 34 chars but contains the app name + year — trivially guessable.

---

## Fix Applied

### 1. Cryptographically Secure Key Generated

```bash
python -c "import secrets; print(secrets.token_hex(32))"
# Output: d970a979b40c1da3ad58f8ca55a62b3e5c9134f05d2dc40b9c8dbc4c8ec56d1e
```

64-character hex string = 256 bits of cryptographic entropy. Stored in `backend/.env` only.

### 2. Startup Validator in `config.py`

```python
@field_validator("SECRET_KEY")
@classmethod
def validate_secret_key(cls, v: str) -> str:
    weak_patterns = [
        "REPLACE", "PLACEHOLDER", "CHANGE", "SECRET", "DEFAULT",
        "shesh9094", "SHESH9094", "diamond", "DIAMOND", "MUST_SET",
    ]
    for pattern in weak_patterns:
        if pattern.lower() in v.lower():
            raise ValueError(f"SECRET_KEY contains forbidden weak pattern '{pattern}'...")
    if len(v) < 32:
        raise ValueError(f"SECRET_KEY is too short ({len(v)} chars). Minimum 32 chars required.")
    return v
```

**Startup FAILS** if SECRET_KEY is missing, weak, or contains placeholder patterns.

### 3. `.env` Protection

```gitignore
# .gitignore (verified)
.env
.env.*
!.env.example
```

`backend/.env` is **never tracked by git** (confirmed: `git show HEAD:backend/.env` → fatal: not in HEAD).

---

## Runtime Proof (pytest)

```
tests/test_p0_security.py::test_secret_key_is_not_placeholder   PASSED
tests/test_p0_security.py::test_secret_key_length               PASSED
tests/test_p0_security.py::test_fake_token_with_old_secret_rejected  PASSED
```

### Fake token with old weak key → REJECTED

```python
# Test: sign a JWT with the OLD insecure key
old_weak_key = "SHESH9094_DIAMOND_SECRET_NODE_2026"
fake_token = jwt.encode({"sub": "admin@test.com", "exp": now+9999}, old_weak_key, "HS256")

GET /api/auth/me
Headers: Authorization: Bearer <fake_token_with_old_key>

RESPONSE: 401 Unauthorized
{"error": "Could not validate credentials"}
```

### Key strength verification

```
len("d970a979b40c1da3ad58f8ca55a62b3e5c9134f05d2dc40b9c8dbc4c8ec56d1e") = 64 chars
Entropy: 256 bits (secrets.token_hex(32) generates cryptographically random bytes)
```

---

## Startup failure test

If SECRET_KEY is removed from .env:

```
pydantic_core._pydantic_core.ValidationError: 1 validation error for Settings
SECRET_KEY
  Value error, SECRET_KEY contains forbidden weak pattern 'MUST_SET'...
  [type=value_error, ...]
```

App refuses to start. ✅

---

## Test Execution Evidence

```
33 passed, 2 deselected, 4 warnings in 2.99s
exit code: 0
```
