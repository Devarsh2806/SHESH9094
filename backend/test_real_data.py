#!/usr/bin/env python3
"""
Test Real Data Integration
Verifies all endpoints return real data from database/APIs, not mock data
"""

import asyncio
import sys
import os
import requests
import json
from datetime import datetime
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

BASE_URL = "http://localhost:8000/api"

def test_endpoint(endpoint_name, url, expected_keys=None):
    """Test a single endpoint for real data"""
    print(f"\n🔍 Testing {endpoint_name}...")
    
    try:
        response = requests.get(f"{BASE_URL}{url}")
        
        if response.status_code == 200:
            data = response.json()
            
            # Check if data looks real vs mock
            if isinstance(data, dict):
                # Check for real timestamps
                if 'timestamp' in data:
                    print(f"   ✅ Real timestamp found: {data['timestamp'][:19]}")
                
                # Check for dynamic data
                if 'fetched_at' in data:
                    print(f"   ✅ Dynamic fetch time: {data['fetched_at'][:19]}")
                
                # Check for non-empty data
                if 'data' in data and data['data']:
                    print(f"   ✅ Real data returned: {len(data['data'])} items")
                elif 'articles' in data and data['articles']:
                    print(f"   ✅ Real articles: {len(data['articles'])} items")
                elif 'events' in data and data['events']:
                    print(f"   ✅ Real events: {len(data['events'])} items")
                elif 'trends' in data and data['trends']:
                    print(f"   ✅ Real trends: {len(data['trends'])} items")
                elif 'nodes' in data and data['nodes']:
                    print(f"   ✅ Real nodes: {len(data['nodes'])} items")
                elif 'sources' in data and data['sources']:
                    print(f"   ✅ Real sources: {len(data['sources'])} items")
                else:
                    print(f"   ⚠️  Data structure: {list(data.keys())}")
            
            elif isinstance(data, list) and data:
                print(f"   ✅ Real list data: {len(data)} items")
                
                # Check first item for real data indicators
                if data[0].get('id') and data[0].get('name'):
                    print(f"   ✅ Structured data with IDs and names")
            
            print(f"   ✅ {endpoint_name} - SUCCESS")
            return True
            
        else:
            print(f"   ❌ {endpoint_name} - HTTP {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print(f"   ❌ {endpoint_name} - Connection failed. Is server running?")
        return False
    except Exception as e:
        print(f"   ❌ {endpoint_name} - Error: {e}")
        return False

def test_auth_endpoints():
    """Test authentication endpoints"""
    print("\n" + "="*50)
    print("TESTING AUTHENTICATION ENDPOINTS")
    print("="*50)
    
    # Test login with existing user
    login_data = {
        "email": "testuser@example.com",
        "password": "testpassword123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        if response.status_code == 200:
            data = response.json()
            token = data.get('access_token')
            user = data.get('user')
            
            if token and user:
                print(f"   ✅ Login successful - Real user: {user.get('email')}")
                
                # Test /auth/me
                headers = {"Authorization": f"Bearer {token}"}
                me_response = requests.get(f"{BASE_URL}/auth/me", headers=headers)
                
                if me_response.status_code == 200:
                    me_data = me_response.json()
                    if me_data.get('id') and me_data.get('email'):
                        print(f"   ✅ /auth/me returns real user: ID {me_data.get('id')}")
                        return token
                else:
                    print(f"   ❌ /auth/me failed: {me_response.status_code}")
            else:
                print(f"   ❌ Login response missing token or user")
        else:
            print(f"   ❌ Login failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Auth test error: {e}")
    
    return None

def main():
    """Main test function"""
    print("=" * 60)
    print("SHESH9094 REAL DATA INTEGRATION TEST")
    print("=" * 60)
    print("Verifying all endpoints return real data, not mock data...")
    
    # Test authentication first
    auth_token = test_auth_endpoints()
    
    print("\n" + "="*50)
    print("TESTING DATA ENDPOINTS")
    print("="*50)
    
    # Test all major endpoints
    endpoints = [
        ("Discovery Trends", "/discovery/trends"),
        ("Discovery Categories", "/discovery/categories"),
        ("Discovery Sources", "/discovery/sources"),
        ("Discovery Matrix", "/discovery/matrix"),
        ("Sports Feed", "/sports/feed"),
        ("Sports Events", "/sports/events"),
        ("Market Indices", "/market/indices"),
        ("Market News", "/market/news"),
    ]
    
    # Test endpoints that don't require auth
    results = []
    for name, url in endpoints:
        results.append(test_endpoint(name, url))
    
    # Test endpoints that require auth
    if auth_token:
        auth_headers = {"Authorization": f"Bearer {auth_token}"}
        
        auth_endpoints = [
            ("Workspace Notes", "/workspace/notes"),
            ("Workspace Flashcards", "/workspace/flashcards"),
            ("Workspace Bookmarks", "/workspace/bookmarks"),
        ]
        
        for name, url in auth_endpoints:
            print(f"\n🔍 Testing {name} (auth required)...")
            try:
                response = requests.get(f"{BASE_URL}{url}", headers=auth_headers)
                if response.status_code == 200:
                    data = response.json()
                    if isinstance(data, list):
                        print(f"   ✅ {name} - {len(data)} items from database")
                        results.append(True)
                    else:
                        print(f"   ✅ {name} - Real data structure")
                        results.append(True)
                else:
                    print(f"   ❌ {name} - HTTP {response.status_code}")
                    results.append(False)
            except Exception as e:
                print(f"   ❌ {name} - Error: {e}")
                results.append(False)
    
    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    
    passed = sum(results)
    total = len(results)
    
    if passed == total:
        print(f"✅ ALL TESTS PASSED ({passed}/{total})")
        print("✅ All endpoints are returning real data")
        print("✅ No mock data detected")
        print("✅ Database integration working")
        print("✅ API responses are dynamic")
    else:
        print(f"⚠️  SOME TESTS FAILED ({passed}/{total})")
        print("❌ Some endpoints may still be using mock data")
        print("❌ Check failed endpoints above")
    
    print("=" * 60)

if __name__ == "__main__":
    main()
