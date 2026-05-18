import pytest
import uuid

# Unique test user credentials
TEST_USER_EMAIL = f"test_{uuid.uuid4().hex[:8]}@test-domain.shesh9094.ai"
TEST_USER_PASS = "StrictPassword123!"

def test_user_registration(client):
    """Test successful user registration with valid payload."""
    payload = {
        "email": TEST_USER_EMAIL,
        "password": TEST_USER_PASS,
        "full_name": "Test Aspirant"
    }
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code in (200, 201), f"Registration failed: {response.text}"
    
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == TEST_USER_EMAIL

def test_duplicate_registration_edge_case(client):
    """Test that the system properly blocks duplicate email registrations."""
    payload = {
        "email": TEST_USER_EMAIL,
        "password": "AnotherPassword456!",
        "full_name": "Clone Aspirant"
    }
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == 400
    error_text = response.text.lower()
    assert "already exists" in error_text or "already registered" in error_text, (
        f"Expected duplicate registration error, got: {response.text}"
    )

def test_password_validation_edge_case(client):
    """Test that weak passwords trigger a 422 Unprocessable Entity due to Pydantic field_validator."""
    payload = {
        "email": f"weak_{uuid.uuid4().hex[:4]}@test-domain.shesh9094.ai",
        "password": "short", # Less than 8 chars
        "full_name": "Weak Aspirant"
    }
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == 422
    assert "error" in response.json()

def test_user_login(client):
    """Test successful login and JWT acquisition."""
    payload = {
        "username": TEST_USER_EMAIL,
        "password": TEST_USER_PASS
    }
    # OAuth2PasswordRequestForm requires x-www-form-urlencoded
    response = client.post("/api/auth/login", data=payload)
    assert response.status_code == 200
    
    data = response.json()
    assert "access_token" in data
    
def test_invalid_login_edge_case(client):
    """Test login with incorrect password returns generic 401 to prevent enumeration."""
    payload = {
        "username": TEST_USER_EMAIL,
        "password": "WrongPassword!"
    }
    response = client.post("/api/auth/login", data=payload)
    assert response.status_code == 401
    # Backend returns "Invalid email or password." — check for key words
    error_body = response.text.lower()
    assert "invalid" in error_body or "incorrect" in error_body, (
        f"Expected invalid credentials error, got: {response.text}"
    )

def test_get_current_user_profile(client):
    """Test fetching the /me endpoint utilizing the Bearer token."""
    # First login to get token
    login_res = client.post("/api/auth/login", data={"username": TEST_USER_EMAIL, "password": TEST_USER_PASS})
    token = login_res.json()["access_token"]
    
    # Fetch profile
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/auth/me", headers=headers)
    
    assert response.status_code == 200
    assert response.json()["email"] == TEST_USER_EMAIL
    assert response.json()["is_active"] is True
