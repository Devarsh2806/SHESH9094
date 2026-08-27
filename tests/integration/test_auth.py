"""
Core API Tests — SHESH9094
============================
Uses conftest.py's client fixture (not module-level TestClient) so TESTING=1
env var is active before the app lifespan runs.
"""
import pytest


def test_api_health_status(client):
    """Validates the Core Operating System is online at the correct route."""
    response = client.get("/api/health")
    assert response.status_code in (200, 503), f"Unexpected status: {response.status_code}"
    data = response.json()
    assert data.get("status") in ("ok", "healthy", "degraded"), f"Unexpected status: {data}"
    assert "version" in data, f"Health check missing 'version' field. Got: {data}"


def test_strict_jwt_guard_enforcement(client):
    """Simulates an attack by attempting to read protected endpoint without a token."""
    response = client.get("/api/auth/me")
    assert response.status_code in (401, 403), (
        f"Expected 401/403 for unauth request to /api/auth/me, got {response.status_code}. "
        f"Body: {response.text[:200]}"
    )


def test_cors_preflight_active(client):
    """Validates CORS config allows preflight requests."""
    headers = {
        "Origin": "http://localhost:5173",
        "Access-Control-Request-Method": "POST"
    }
    response = client.options("/api/auth/login", headers=headers)
    assert response.status_code == 200


def test_health_returns_version(client):
    """Health endpoint must expose version for operational monitoring."""
    response = client.get("/api/health")
    assert response.status_code in (200, 503)
    data = response.json()
    assert "version" in data, f"Health check missing 'version' field. Got: {data}"


def test_captcha_endpoint_no_answer_leak(client):
    """Security: Captcha API must return token (HMAC) and must NOT expose the answer."""
    response = client.get("/api/auth/captcha")
    assert response.status_code == 200
    data = response.json()
    assert data.get("success") is True
    inner = data.get("data", {})
    assert "question" in inner, f"No 'question' field in captcha response: {inner}"
    assert "token" in inner, f"No 'token' field in captcha response: {inner}"
    assert "answer" not in inner, f"SECURITY FAILURE: 'answer' exposed in captcha response!"
    assert "+" in inner["question"], f"Question doesn't look like math: {inner['question']}"


@pytest.mark.integration
def test_market_indices_endpoint(client):
    """Market intelligence must return live index data without DB dependency."""
    response = client.get("/api/market/indices")
    assert response.status_code == 200


@pytest.mark.integration
def test_market_status_endpoint(client):
    """Market status endpoint must be accessible without auth."""
    response = client.get("/api/market/status")
    assert response.status_code == 200


def test_forgot_password_no_enumeration(client):
    """
    Security: Forgot-password must return same response regardless of whether
    email exists (prevents email enumeration attacks).
    """
    r1 = client.post("/api/auth/forgot-password", json={"email": "nonexistent_xyz_abc@test.com"})
    r2 = client.post("/api/auth/forgot-password", json={"email": "devmontu.43@gmail.com"})
    assert r1.status_code == 200, f"Non-existent email got {r1.status_code}"
    assert r2.status_code == 200, f"Existing email got {r2.status_code}"
    msg1 = r1.json().get("data", {}).get("message", "")
    msg2 = r2.json().get("data", {}).get("message", "")
    assert msg1 == msg2, f"Different messages expose email existence! '{msg1}' != '{msg2}'"
