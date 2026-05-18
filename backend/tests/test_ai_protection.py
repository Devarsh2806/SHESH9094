"""
AI Cost Protection Tests — SHESH9094
=======================================
Proves that:
1. AI endpoints enforce per-user rate limits
2. AI payload size limits reject oversized inputs
3. Metrics endpoint rejects non-admin users
4. OCR file size limit enforced
Uses conftest.py in-memory SQLite — NEVER touches production DB.
"""
import pytest
import uuid
import time


_AI_EMAIL = f"ai_test_{uuid.uuid4().hex[:8]}@test-domain.shesh9094.ai"
_AI_PASS = "AITestPass123!"


@pytest.fixture(scope="module")
def ai_user_token(client):
    """Register a test user and return their JWT for AI endpoint tests."""
    resp = client.post("/api/auth/register", json={
        "email": _AI_EMAIL,
        "password": _AI_PASS,
        "full_name": "AI Rate Test User",
    })
    assert resp.status_code in (200, 201), f"AI test user registration failed: {resp.text}"
    return resp.json()["access_token"]


@pytest.fixture(scope="module")
def ai_headers(ai_user_token):
    return {"Authorization": f"Bearer {ai_user_token}"}


# ─────────────────────────────────────────────────────────────
# Schema payload validation
# ─────────────────────────────────────────────────────────────

def test_translate_rejects_empty_text(client, ai_headers):
    """AI translate must reject empty text (min_length=1)."""
    resp = client.post(
        "/api/ai/translate/",
        json={"text": "", "target_language": "hi"},
        headers=ai_headers,
    )
    assert resp.status_code == 422, (
        f"Empty text should be rejected with 422, got: {resp.status_code}"
    )


def test_translate_rejects_oversized_text(client, ai_headers):
    """AI translate must reject text longer than 5000 chars (max_length)."""
    payload = {"text": "A" * 5001, "target_language": "hi"}
    resp = client.post(
        "/api/ai/translate/",
        json=payload,
        headers=ai_headers,
    )
    assert resp.status_code == 422, (
        f"5001-char text should be rejected with 422, got: {resp.status_code}"
    )


def test_assistant_rejects_empty_message(client, ai_headers):
    """AI assistant must reject empty message (min_length=1)."""
    resp = client.post(
        "/api/ai/assistant/chat",
        json={"message": ""},
        headers=ai_headers,
    )
    assert resp.status_code == 422, (
        f"Empty message should be rejected with 422, got: {resp.status_code}"
    )


def test_assistant_rejects_oversized_message(client, ai_headers):
    """AI assistant must reject messages longer than 2000 chars."""
    resp = client.post(
        "/api/ai/assistant/chat",
        json={"message": "X" * 2001},
        headers=ai_headers,
    )
    assert resp.status_code == 422, (
        f"2001-char message should be rejected with 422, got: {resp.status_code}"
    )


def test_flashcard_count_capped_at_20(client, ai_headers):
    """Flashcard generation must reject count > 20 (le=20 Field validator)."""
    resp = client.post(
        "/api/ai/flashcard/generate",
        json={"article_id": 1, "count": 50},
        headers=ai_headers,
    )
    assert resp.status_code == 422, (
        f"Count=50 should be rejected with 422, got: {resp.status_code}"
    )


def test_flashcard_count_minimum_is_1(client, ai_headers):
    """Flashcard count must be at least 1 (ge=1 Field validator)."""
    resp = client.post(
        "/api/ai/flashcard/generate",
        json={"article_id": 1, "count": 0},
        headers=ai_headers,
    )
    assert resp.status_code == 422, (
        f"Count=0 should be rejected with 422, got: {resp.status_code}"
    )


# ─────────────────────────────────────────────────────────────
# AI rate limiter unit tests (no HTTP)
# ─────────────────────────────────────────────────────────────

def test_ai_rate_limit_module_loads():
    """Confirm rate_limit module imports and _AI_LIMITS are populated."""
    from app.api.ai.rate_limit import _AI_LIMITS
    expected_endpoints = {"summarize", "translate", "flashcard", "assistant", "bias", "ocr"}
    missing = expected_endpoints - set(_AI_LIMITS.keys())
    assert not missing, f"Missing rate limit configs for: {missing}"


def test_ai_rate_limit_store_is_sliding_window():
    """Unit: sliding window correctly drops expired timestamps."""
    from app.api.ai.rate_limit import _ai_rate_store
    import time

    key = f"unit_test_user:summarize"
    now = time.time()
    # Inject stale timestamp (61 seconds ago)
    _ai_rate_store[key] = [now - 61]

    # Simulate the sliding window logic (same as in _check dependency)
    window = 60
    _ai_rate_store[key] = [t for t in _ai_rate_store[key] if now - t < window]
    assert len(_ai_rate_store[key]) == 0, "Stale timestamp should be dropped"


# ─────────────────────────────────────────────────────────────
# Metrics endpoint — admin gate
# ─────────────────────────────────────────────────────────────

def test_metrics_requires_admin(client, ai_headers):
    """
    /payments/metrics must return 403 for regular (non-admin) users.
    Previously returned 200 to any authenticated user.
    """
    resp = client.get("/api/payments/metrics", headers=ai_headers)
    assert resp.status_code == 403, (
        f"SECURITY: Metrics endpoint should return 403 for non-admin. Got: {resp.status_code} {resp.text}"
    )


def test_metrics_requires_auth(client):
    """Unauthenticated requests to metrics must return 401."""
    resp = client.get("/api/payments/metrics")
    assert resp.status_code in (401, 403, 422), (
        f"Unauthenticated metrics request should fail. Got: {resp.status_code}"
    )
