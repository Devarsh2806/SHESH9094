import pytest
from fastapi.testclient import TestClient
from main import app

# Standard synthetic client simulating HTTP hits without spinning up the network ports
client = TestClient(app)

def test_api_health_status():
    """Validates the Core Operating System is online."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}

def test_strict_jwt_guard_enforcement():
    """Simulates an attack by attempting to read sensitive flashcards without an encrypted token."""
    response = client.get("/api/workspace/my-flashcards")
    # Ensure the system returns a 401 Unauthorized Error natively
    assert response.status_code == 401
    assert "detail" in response.json()

def test_cors_preflight_active():
    """Validates CORS config isn't blocking native OPTIONS preflight requests blindly."""
    headers = {
        "Origin": "http://localhost:5173",
        "Access-Control-Request-Method": "POST"
    }
    response = client.options("/api/auth/login", headers=headers)
    assert response.status_code == 200
