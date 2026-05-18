import requests
import json

base_url = "http://127.0.0.1:8000/api"

def test_auth():
    print("--- Testing Auth Flow ---")
    data = {
        "email": "devmontu.43@gmail.com",
        "password": "123456",
        "full_name": "Dev Montu"
    }
    
    # Register
    print("Registering...")
    r = requests.post(f"{base_url}/auth/register", json=data)
    print(f"Status: {r.status_code}")
    print(f"Response: {r.text}")
    
    # Login
    print("\nLogging in...")
    r = requests.post(f"{base_url}/auth/login", json={"email": data["email"], "password": data["password"]})
    print(f"Status: {r.status_code}")
    login_data = r.json()
    print(f"Response: {json.dumps(login_data, indent=2)}")
    
    token = login_data.get("access_token")
    if not token:
        print("❌ Login failed - no token received")
        return
    
    # Get Me
    print("\nGetting current user...")
    headers = {"Authorization": f"Bearer {token}"}
    r = requests.get(f"{base_url}/auth/me", headers=headers)
    print(f"Status: {r.status_code}")
    print(f"Response: {json.dumps(r.json(), indent=2)}")

if __name__ == "__main__":
    test_auth()
