import httpx
import sys

def test_registration():
    url = "http://localhost:8000/api/auth/register"
    payload = {
        "email": "tester_final@sh9094.ai",
        "password": "password123",
        "full_name": "Test Handshake"
    }
    try:
        response = httpx.post(url, json=payload, timeout=10.0)
        print(f"Status: {response.status_code}")
        print(f"Body: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_registration()
