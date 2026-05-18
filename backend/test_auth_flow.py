#!/usr/bin/env python3
"""
End-to-End Authentication Flow Test
Tests complete user registration, login, and auth/me flow
"""

import asyncio
import aiohttp
import json
from datetime import datetime

# Test configuration
BASE_URL = "http://localhost:8000"
API_BASE = f"{BASE_URL}/api"

# Test user data
TEST_USER = {
    "email": f"testuser_{datetime.now().timestamp()}@example.com",
    "password": "TestPassword123!",
    "full_name": "Test User"
}

class AuthFlowTester:
    def __init__(self):
        self.session = None
        self.access_token = None
        self.user_data = None
        
    async def setup(self):
        """Setup HTTP session"""
        self.session = aiohttp.ClientSession()
        print("🔧 HTTP session initialized")
        
    async def cleanup(self):
        """Cleanup HTTP session"""
        if self.session:
            await self.session.close()
            print("🧹 HTTP session closed")
            
    async def test_registration(self):
        """Test user registration endpoint"""
        print("\n" + "="*50)
        print("📝 TESTING USER REGISTRATION")
        print("="*50)
        
        try:
            url = f"{API_BASE}/auth/register"
            print(f"📡 POST {url}")
            print(f"📤 Data: {json.dumps({k: v for k, v in TEST_USER.items() if k != 'password'}, indent=2)}")
            
            async with self.session.post(url, json=TEST_USER) as response:
                print(f"📥 Status: {response.status}")
                
                if response.status == 200:
                    data = await response.json()
                    print("✅ Registration successful!")
                    print(f"📄 Response: {json.dumps(data, indent=2)}")
                    
                    # Extract token and user data
                    self.access_token = data.get('access_token')
                    self.user_data = data.get('user')
                    
                    if self.access_token:
                        print(f"🔑 Access token received: {self.access_token[:20]}...")
                    else:
                        print("❌ No access token in response")
                        return False
                        
                    if self.user_data:
                        print(f"👤 User data: {self.user_data.get('email')}")
                    else:
                        print("❌ No user data in response")
                        return False
                        
                    return True
                else:
                    error_text = await response.text()
                    print(f"❌ Registration failed: {response.status}")
                    print(f"📄 Error: {error_text}")
                    return False
                    
        except Exception as e:
            print(f"❌ Registration error: {str(e)}")
            return False
            
    async def test_login(self):
        """Test user login endpoint"""
        print("\n" + "="*50)
        print("🔐 TESTING USER LOGIN")
        print("="*50)
        
        try:
            url = f"{API_BASE}/auth/login"
            login_data = {
                "email": TEST_USER["email"],
                "password": TEST_USER["password"]
            }
            
            print(f"📡 POST {url}")
            print(f"📤 Data: {json.dumps({k: v for k, v in login_data.items() if k != 'password'}, indent=2)}")
            
            async with self.session.post(url, json=login_data) as response:
                print(f"📥 Status: {response.status}")
                
                if response.status == 200:
                    data = await response.json()
                    print("✅ Login successful!")
                    print(f"📄 Response: {json.dumps(data, indent=2)}")
                    
                    # Update token and user data
                    self.access_token = data.get('access_token')
                    self.user_data = data.get('user')
                    
                    if self.access_token:
                        print(f"🔑 Access token received: {self.access_token[:20]}...")
                    else:
                        print("❌ No access token in response")
                        return False
                        
                    return True
                else:
                    error_text = await response.text()
                    print(f"❌ Login failed: {response.status}")
                    print(f"📄 Error: {error_text}")
                    return False
                    
        except Exception as e:
            print(f"❌ Login error: {str(e)}")
            return False
            
    async def test_auth_me(self):
        """Test /auth/me endpoint"""
        print("\n" + "="*50)
        print("👤 TESTING /AUTH/ME ENDPOINT")
        print("="*50)
        
        if not self.access_token:
            print("❌ No access token available")
            return False
            
        try:
            url = f"{API_BASE}/auth/me"
            headers = {"Authorization": f"Bearer {self.access_token}"}
            
            print(f"📡 GET {url}")
            print(f"🔐 Headers: Authorization: Bearer {self.access_token[:20]}...")
            
            async with self.session.get(url, headers=headers) as response:
                print(f"📥 Status: {response.status}")
                
                if response.status == 200:
                    data = await response.json()
                    print("✅ /auth/me successful!")
                    print(f"📄 Response: {json.dumps(data, indent=2)}")
                    
                    # Verify user data matches
                    if data.get('email') == TEST_USER['email']:
                        print("✅ User email matches")
                    else:
                        print(f"❌ Email mismatch: expected {TEST_USER['email']}, got {data.get('email')}")
                        return False
                        
                    return True
                else:
                    error_text = await response.text()
                    print(f"❌ /auth/me failed: {response.status}")
                    print(f"📄 Error: {error_text}")
                    return False
                    
        except Exception as e:
            print(f"❌ /auth/me error: {str(e)}")
            return False
            
    async def test_invalid_token(self):
        """Test /auth/me with invalid token"""
        print("\n" + "="*50)
        print("🚫 TESTING INVALID TOKEN")
        print("="*50)
        
        try:
            url = f"{API_BASE}/auth/me"
            headers = {"Authorization": "Bearer invalid_token_here"}
            
            print(f"📡 GET {url}")
            print(f"🔐 Headers: Authorization: Bearer invalid_token_here")
            
            async with self.session.get(url, headers=headers) as response:
                print(f"📥 Status: {response.status}")
                
                if response.status == 401:
                    print("✅ Invalid token properly rejected!")
                    return True
                else:
                    error_text = await response.text()
                    print(f"❌ Should have returned 401, got {response.status}")
                    print(f"📄 Error: {error_text}")
                    return False
                    
        except Exception as e:
            print(f"❌ Invalid token test error: {str(e)}")
            return False
            
    async def run_full_test(self):
        """Run complete authentication flow test"""
        print("🚀 STARTING END-TO-END AUTHENTICATION TEST")
        print(f"📧 Test user: {TEST_USER['email']}")
        
        await self.setup()
        
        results = {
            "registration": False,
            "login": False,
            "auth_me": False,
            "invalid_token": False
        }
        
        try:
            # Test registration
            results["registration"] = await self.test_registration()
            
            # Test login
            if results["registration"]:
                results["login"] = await self.test_login()
            else:
                print("⏭️ Skipping login due to registration failure")
                
            # Test /auth/me
            if results["login"]:
                results["auth_me"] = await self.test_auth_me()
            else:
                print("⏭️ Skipping /auth/me due to login failure")
                
            # Test invalid token
            results["invalid_token"] = await self.test_invalid_token()
            
        finally:
            await self.cleanup()
            
        # Print summary
        print("\n" + "="*50)
        print("📊 TEST RESULTS SUMMARY")
        print("="*50)
        
        passed = sum(1 for result in results.values() if result)
        total = len(results)
        
        for test_name, result in results.items():
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{test_name.replace('_', ' ').title()}: {status}")
            
        print(f"\n🎯 Overall: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 ALL TESTS PASSED! Authentication flow is working correctly.")
        else:
            print("⚠️ Some tests failed. Please check the errors above.")
            
        return passed == total

async def main():
    """Main test runner"""
    tester = AuthFlowTester()
    success = await tester.run_full_test()
    
    if success:
        print("\n✅ End-to-end authentication test completed successfully!")
        exit(0)
    else:
        print("\n❌ End-to-end authentication test failed!")
        exit(1)

if __name__ == "__main__":
    asyncio.run(main())
