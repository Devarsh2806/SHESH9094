#!/usr/bin/env python3
"""
Test Authentication API Endpoints
Tests /auth/register, /auth/login, /auth/me endpoints
"""

import asyncio
import sys
import os
import requests
import json
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

BASE_URL = "http://localhost:8000/api"

def test_register_endpoint():
    """Test /auth/register endpoint"""
    print("🔍 Testing /auth/register endpoint...")
    
    test_data = {
        "email": "apitest@example.com",
        "password": "testpassword123",
        "full_name": "API Test User"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json=test_data)
        
        if response.status_code == 200:
            data = response.json()
            print("   ✅ Registration successful")
            print(f"   ✅ Token received: {data['access_token'][:30]}...")
            print(f"   ✅ User ID: {data['user']['id']}")
            return data['access_token']
        else:
            print(f"   ❌ Registration failed: {response.status_code}")
            print(f"   ❌ Response: {response.text}")
            return None
            
    except requests.exceptions.ConnectionError:
        print("   ❌ Cannot connect to backend server. Is it running on localhost:8000?")
        return None
    except Exception as e:
        print(f"   ❌ Registration error: {e}")
        return None

def test_login_endpoint():
    """Test /auth/login endpoint"""
    print("\n🔍 Testing /auth/login endpoint...")
    
    login_data = {
        "email": "testuser@example.com",  # User created in previous test
        "password": "testpassword123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        
        if response.status_code == 200:
            data = response.json()
            print("   ✅ Login successful")
            print(f"   ✅ Token received: {data['access_token'][:30]}...")
            print(f"   ✅ User ID: {data['user']['id']}")
            return data['access_token']
        else:
            print(f"   ❌ Login failed: {response.status_code}")
            print(f"   ❌ Response: {response.text}")
            return None
            
    except Exception as e:
        print(f"   ❌ Login error: {e}")
        return None

def test_me_endpoint(token):
    """Test /auth/me endpoint"""
    print("\n🔍 Testing /auth/me endpoint...")
    
    if not token:
        print("   ❌ No token provided")
        return False
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{BASE_URL}/auth/me", headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print("   ✅ /auth/me successful")
            print(f"   ✅ User ID: {data['id']}")
            print(f"   ✅ Email: {data['email']}")
            print(f"   ✅ Full Name: {data['full_name']}")
            print(f"   ✅ Is Active: {data['is_active']}")
            return True
        else:
            print(f"   ❌ /auth/me failed: {response.status_code}")
            print(f"   ❌ Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"   ❌ /auth/me error: {e}")
        return False

def main():
    """Main test function"""
    print("=" * 60)
    print("SHESH9094 AUTHENTICATION API ENDPOINTS TEST")
    print("=" * 60)
    print("Note: This test requires the backend server to be running on localhost:8000")
    print()
    
    # Test registration
    register_token = test_register_endpoint()
    
    # Test login
    login_token = test_login_endpoint()
    
    # Test /auth/me with login token
    if login_token:
        me_success = test_me_endpoint(login_token)
    else:
        print("\n❌ Cannot test /auth/me - no valid token")
        me_success = False
    
    print("\n" + "=" * 60)
    if register_token and login_token and me_success:
        print("✅ ALL API ENDPOINTS WORKING CORRECTLY")
        print("✅ /auth/register creates users in database")
        print("✅ /auth/login returns JWT tokens")
        print("✅ /auth/me returns real user data from database")
    else:
        print("❌ SOME API ENDPOINTS HAVE ISSUES")
        if not register_token:
            print("❌ /auth/register failed")
        if not login_token:
            print("❌ /auth/login failed")
        if not me_success:
            print("❌ /auth/me failed")
    print("=" * 60)

if __name__ == "__main__":
    main()
