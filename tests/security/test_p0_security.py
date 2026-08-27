"""
P0 Security Tests — SHESH9094
================================
Runtime proof for all P0 critical security fixes.
Uses conftest.py fixtures (not module-level TestClient) so TESTING=1 is active.
"""
import pytest
import uuid
import jose.jwt as jwt
import time


# ── Unique email per test run ──────────────────────────────────────────────────
_TEST_EMAIL = f"security_{uuid.uuid4().hex[:8]}@test-domain.shesh9094.ai"
_TEST_PASS = "SecurePass123!"


@pytest.fixture(scope="module")
def auth_token(client):
    """Register once per module, return JWT. Session-scoped to avoid rate limit."""
    reg = client.post("/api/auth/register", json={
        "email": _TEST_EMAIL,
        "password": _TEST_PASS,
        "full_name": "Security Test User",
    })
    assert reg.status_code in (200, 201), f"Security test registration failed: {reg.text}"
    return reg.json()["access_token"]


@pytest.fixture(scope="module")
def auth_headers(auth_token):
    return {"Authorization": f"Bearer {auth_token}"}


# ─────────────────────────────────────────────────────────────
# P0-1: Payment Bypass Prevention
# ─────────────────────────────────────────────────────────────

def test_subscribe_requires_real_payment_standard_tier(client, auth_headers):
    """Calling /subscribe with 'standard' tier MUST return 402, not 200."""
    resp = client.post(
        "/api/payments/subscribe",
        json={"tier": "standard", "plan": "monthly"},
        headers=auth_headers,
    )
    assert resp.status_code == 402, (
        f"SECURITY FAILURE: /subscribe returned {resp.status_code} not 402. "
        f"Free premium bypass is still active! Body: {resp.text[:300]}"
    )


def test_subscribe_requires_real_payment_premium_tier(client, auth_headers):
    """Calling /subscribe with 'premium' tier MUST return 402."""
    resp = client.post(
        "/api/payments/subscribe",
        json={"tier": "premium", "plan": "annual"},
        headers=auth_headers,
    )
    assert resp.status_code == 402


def test_subscribe_requires_real_payment_diamond_tier(client, auth_headers):
    """Calling /subscribe with 'diamond' tier MUST return 402."""
    resp = client.post(
        "/api/payments/subscribe",
        json={"tier": "diamond", "plan": "monthly"},
        headers=auth_headers,
    )
    assert resp.status_code == 402


def test_subscribe_blocked_without_auth(client):
    """Unauthenticated call to /subscribe must return 401, not grant premium."""
    resp = client.post(
        "/api/payments/subscribe",
        json={"tier": "diamond", "plan": "monthly"},
    )
    assert resp.status_code in (401, 403, 422), (
        f"SECURITY FAILURE: Unauthenticated subscribe returned {resp.status_code}."
    )


def test_webhook_rejects_missing_signature(client):
    """Razorpay webhook endpoint must reject requests with no signature."""
    resp = client.post(
        "/api/payments/webhook/razorpay",
        json={"user_email": "victim@example.com", "payment_id": "pay_fake", "status": "captured"},
    )
    assert resp.status_code in (400, 503), (
        f"Webhook accepted request without signature! Status: {resp.status_code}"
    )


def test_user_is_not_premium_after_blocked_subscribe(client, auth_headers):
    """
    After the blocked /subscribe call, verify user's is_premium is still False.
    This is the ultimate proof the bypass is fixed.
    """
    client.post(
        "/api/payments/subscribe",
        json={"tier": "diamond", "plan": "monthly"},
        headers=auth_headers,
    )
    me = client.get("/api/auth/me", headers=auth_headers)
    assert me.status_code == 200, f"Could not fetch user profile: {me.text}"
    user = me.json()
    assert user.get("is_premium") is False, (
        f"CRITICAL: User became premium after blocked payment! Profile: {user}"
    )


# ─────────────────────────────────────────────────────────────
# P0-2: JWT Secret Strength
# ─────────────────────────────────────────────────────────────

def test_secret_key_is_not_placeholder():
    """SECRET_KEY must not contain known weak patterns."""
    from app.core.config import settings
    weak_patterns = ["SHESH9094", "REPLACE", "PLACEHOLDER", "DIAMOND", "diamond", "shesh", "MUST_SET"]
    for pattern in weak_patterns:
        assert pattern.lower() not in settings.SECRET_KEY.lower(), (
            f"SECURITY FAILURE: SECRET_KEY contains weak pattern '{pattern}'."
        )


def test_secret_key_length():
    """SECRET_KEY must be at least 32 characters."""
    from app.core.config import settings
    assert len(settings.SECRET_KEY) >= 32, (
        f"SECURITY FAILURE: SECRET_KEY is only {len(settings.SECRET_KEY)} chars."
    )


def test_fake_token_with_old_secret_rejected(client):
    """A JWT signed with the OLD weak key must be rejected by the hardened backend."""
    old_weak_key = "SHESH9094_DIAMOND_SECRET_NODE_2026"
    fake_token = jwt.encode(
        {"sub": "admin@test.com", "exp": int(time.time()) + 9999},
        old_weak_key,
        algorithm="HS256",
    )
    resp = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {fake_token}"},
    )
    assert resp.status_code == 401, (
        f"SECURITY FAILURE: Old weak-key JWT was ACCEPTED! Status: {resp.status_code}."
    )


# ─────────────────────────────────────────────────────────────
# P0-3: Test DB Isolation
# ─────────────────────────────────────────────────────────────

def test_db_override_is_active():
    """Verify get_db is overridden so tests use in-memory SQLite."""
    from app.main import app
    from app.core.database import get_db
    assert get_db in app.dependency_overrides, (
        "CRITICAL: get_db dependency override not active — tests may hit production DB!"
    )


async def test_db_runs_sqlite_query(db_session):
    """Confirm in-memory DB works with a basic SELECT 1."""
    from sqlalchemy import text
    result = await db_session.execute(text("SELECT 1"))
    assert result.scalar() == 1
