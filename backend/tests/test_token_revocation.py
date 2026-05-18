"""
P0-3: JWT Token Revocation Tests — SHESH9094
=============================================
Proves the full login → use → logout → reuse cycle.
After logout, the original token MUST be rejected with 401.
Uses conftest.py in-memory SQLite — NEVER touches production DB.
"""
import pytest
import uuid


_REVOKE_EMAIL = f"revoke_{uuid.uuid4().hex[:8]}@test-domain.shesh9094.ai"
_REVOKE_PASS = "RevokeTest123!"


@pytest.fixture(scope="module")
def registered_user_token(client):
    """Register a fresh test user and return their JWT."""
    resp = client.post("/api/auth/register", json={
        "email": _REVOKE_EMAIL,
        "password": _REVOKE_PASS,
        "full_name": "Revoke Test User",
    })
    assert resp.status_code in (200, 201), f"Registration failed: {resp.text}"
    return resp.json()["access_token"]


def test_token_works_before_logout(client, registered_user_token):
    """PRECONDITION: Token must be valid before logout."""
    resp = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {registered_user_token}"},
    )
    assert resp.status_code == 200, (
        f"Token should be valid before logout. Got: {resp.status_code} {resp.text}"
    )
    assert resp.json()["email"] == _REVOKE_EMAIL


def test_logout_returns_success(client, registered_user_token):
    """Logout endpoint must return 200 with revoked=True."""
    resp = client.post(
        "/api/auth/logout",
        headers={"Authorization": f"Bearer {registered_user_token}"},
    )
    assert resp.status_code == 200, (
        f"Logout failed: {resp.status_code} {resp.text}"
    )
    data = resp.json()
    assert data.get("revoked") is True, f"Expected revoked=True, got: {data}"
    assert data.get("success") is True


def test_revoked_token_rejected(client, registered_user_token):
    """
    CRITICAL: After logout, the same token MUST be rejected with 401.
    This is the core proof that JWT revocation works.
    """
    # Token was already revoked by test_logout_returns_success
    resp = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {registered_user_token}"},
    )
    assert resp.status_code == 401, (
        f"SECURITY FAILURE: Revoked token was ACCEPTED! "
        f"Status: {resp.status_code}, Body: {resp.text[:300]}"
    )


def test_fresh_login_still_works_after_revocation(client, registered_user_token):
    """
    Re-login with the same user after token revocation MUST succeed.
    A fresh JWT (new iat) from a re-login is a different token string
    and MUST NOT be in the blacklist.
    Proves revocation is per-token, not per-user.
    """
    import time
    # Small sleep so the new JWT has a different 'iat' (issued-at) claim
    time.sleep(1)

    resp = client.post("/api/auth/login", data={
        "username": _REVOKE_EMAIL,
        "password": _REVOKE_PASS,
    })
    assert resp.status_code == 200, (
        f"Re-login after revocation failed: {resp.status_code} {resp.text}"
    )
    new_token = resp.json()["access_token"]
    assert new_token, "Expected a new JWT after re-login"
    assert new_token != registered_user_token, "New token should differ from revoked token"

    me_resp = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {new_token}"},
    )
    assert me_resp.status_code == 200, (
        f"New (unrevoked) token rejected after re-login: {me_resp.status_code} {me_resp.text}"
    )
    assert me_resp.json()["email"] == _REVOKE_EMAIL


def test_blacklist_module_is_wired():
    """Confirm blacklist import and singleton exist."""
    from app.core.token_blacklist import blacklist
    assert hasattr(blacklist, "revoke")
    assert hasattr(blacklist, "is_revoked")
    assert hasattr(blacklist, "revoked_count")


def test_blacklist_revoke_and_check():
    """Unit test the blacklist store directly — no HTTP needed."""
    import time
    from app.core.token_blacklist import TokenBlacklist

    bl = TokenBlacklist()
    fake_token = "eyJhbGciOiJIUzI1NiJ9.test.sig"
    future_exp = time.time() + 3600

    assert bl.is_revoked(fake_token) is False, "Token should not be revoked before revoke() call"
    bl.revoke(fake_token, future_exp)
    assert bl.is_revoked(fake_token) is True, "Token should be revoked after revoke() call"
    assert bl.revoked_count == 1


def test_expired_token_auto_removed_from_blacklist():
    """Expired entries are auto-removed from the blacklist (no memory leak)."""
    import time
    from app.core.token_blacklist import TokenBlacklist

    bl = TokenBlacklist()
    old_token = "old.expired.token"
    past_exp = time.time() - 10  # Already expired

    bl.revoke(old_token, past_exp)
    # is_revoked should auto-clean expired entries
    assert bl.is_revoked(old_token) is False, (
        "Expired token should be auto-removed from blacklist"
    )
    assert bl.revoked_count == 0, "Expired entry should be cleaned up"
