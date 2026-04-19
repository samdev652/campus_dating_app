#!/usr/bin/env python
"""
Debug 401 Unauthorized /api/v1/profiles/me/ errors
Tests token authentication, profile creation, and token refresh
"""
import os
import sys
import json
import django
import requests
from datetime import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'unmatch_kenya.settings.development')
django.setup()

from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
from apps.profiles.models import UserProfile

User = get_user_model()

def print_header(title):
    print(f"\n{'='*70}")
    print(f"  {title}")
    print(f"{'='*70}\n")

def test_profile_endpoint():
    """Test the /api/v1/profiles/me/ endpoint with various auth scenarios"""
    
    print_header("TEST: Profile Endpoint Authentication")
    
    # Setup: Create a test user with profile
    email = 'profile-test@kabarak.ac.ke'
    User.objects.filter(email=email).delete()
    
    user = User.objects.create_user(
        email=email,
        username=email,
        password='TestPass123!',
        is_email_verified=True,
    )
    print(f"✅ Created test user: {user.id}")
    
    # Create profile for user
    profile = UserProfile.objects.create(
        user=user,
        display_alias=f'testuser{user.id.hex[:8]}',
        faculty='science_tech',
        year_range='1_2',
    )
    print(f"✅ Created profile: {profile.display_alias}")
    
    # Generate tokens
    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)
    
    api_url = 'http://localhost:8000/api/v1/profiles/me/'
    
    print(f"\n📝 Test 1: WITHOUT Authorization Header")
    print(f"   URL: GET {api_url}")
    print(f"   Headers: None")
    try:
        response = requests.get(api_url)
        print(f"   Status: {response.status_code}")
        print(f"   Response: {json.dumps(response.json(), indent=2)}")
        if response.status_code == 401:
            print(f"   ✅ EXPECTED: 401 Unauthorized (no auth header)")
        else:
            print(f"   ❌ UNEXPECTED: Got {response.status_code}, expected 401")
    except Exception as e:
        print(f"   ❌ ERROR: {str(e)}")
    
    print(f"\n📝 Test 2: WITH Valid Access Token")
    print(f"   URL: GET {api_url}")
    print(f"   Auth: Bearer {access_token[:20]}...")
    try:
        response = requests.get(
            api_url,
            headers={'Authorization': f'Bearer {access_token}'}
        )
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ SUCCESS: Got profile data")
            print(f"      Alias: {data.get('display_alias')}")
            print(f"      Faculty: {data.get('faculty')}")
        else:
            print(f"   ❌ FAILED: {response.status_code}")
            print(f"      Response: {json.dumps(response.json(), indent=2)}")
    except Exception as e:
        print(f"   ❌ ERROR: {str(e)}")
    
    print(f"\n📝 Test 3: WITH Invalid Access Token")
    bad_token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature'
    print(f"   URL: GET {api_url}")
    print(f"   Auth: Bearer {bad_token[:20]}...")
    try:
        response = requests.get(
            api_url,
            headers={'Authorization': f'Bearer {bad_token}'}
        )
        print(f"   Status: {response.status_code}")
        if response.status_code == 401:
            print(f"   ✅ EXPECTED: 401 Unauthorized (invalid token)")
        else:
            print(f"   Response: {json.dumps(response.json(), indent=2)}")
    except Exception as e:
        print(f"   ❌ ERROR: {str(e)}")
    
    print(f"\n📝 Test 4: User WITHOUT Profile")
    # Create another user without profile
    user2 = User.objects.create_user(
        email='noprofile@kabarak.ac.ke',
        username='noprofile@kabarak.ac.ke',
        password='TestPass123!',
        is_email_verified=True,
    )
    refresh2 = RefreshToken.for_user(user2)
    access_token2 = str(refresh2.access_token)
    
    print(f"   URL: GET {api_url}")
    print(f"   Auth: Valid token (user has no profile)")
    try:
        response = requests.get(
            api_url,
            headers={'Authorization': f'Bearer {access_token2}'}
        )
        print(f"   Status: {response.status_code}")
        if response.status_code == 404:
            print(f"   ✅ EXPECTED: 404 Not Found (profile doesn't exist)")
            print(f"      Message: {response.json().get('detail')}")
        else:
            print(f"   Response: {json.dumps(response.json(), indent=2)}")
    except Exception as e:
        print(f"   ❌ ERROR: {str(e)}")
    
    print(f"\n📝 Test 5: Authorization Header Formats")
    formats = [
        ('Bearer only', 'Bearer '),
        ('Missing Bearer', access_token),
        ('Wrong scheme', f'Token {access_token}'),
        ('Malformed', f'Basic {access_token}'),
    ]
    
    for label, auth_header in formats:
        print(f"   {label}: {auth_header[:30]}...")
        try:
            response = requests.get(
                api_url,
                headers={'Authorization': auth_header} if auth_header else {}
            )
            print(f"      Status: {response.status_code}")
        except Exception as e:
            print(f"      ERROR: {str(e)}")


def test_token_flow():
    """Test the complete token flow from login to profile access"""
    
    print_header("TEST: Complete Token Flow")
    
    # Setup: Create user
    email = 'flowtest@kabarak.ac.ke'
    User.objects.filter(email=email).delete()
    
    user = User.objects.create_user(
        email=email,
        username=email,
        password='FlowTest123!',
        is_email_verified=True,
    )
    
    profile = UserProfile.objects.create(
        user=user,
        display_alias='flowtest',
        faculty='law',
        year_range='2_3',
    )
    
    api_base = 'http://localhost:8000/api/v1'
    
    print(f"📝 Step 1: Login")
    login_url = f'{api_base}/auth/login/'
    login_data = {
        'email': email,
        'password': 'FlowTest123!'
    }
    
    try:
        response = requests.post(login_url, json=login_data)
        if response.status_code == 200:
            tokens = response.json()
            access = tokens.get('access')
            refresh = tokens.get('refresh')
            print(f"   ✅ Login successful")
            print(f"      Access token: {access[:20]}...")
            print(f"      Refresh token: {refresh[:20]}...")
        else:
            print(f"   ❌ Login failed: {response.status_code}")
            print(f"      {response.json()}")
            return
    except Exception as e:
        print(f"   ❌ ERROR: {str(e)}")
        return
    
    print(f"\n📝 Step 2: Access Profile with Token")
    profile_url = f'{api_base}/profiles/me/'
    try:
        response = requests.get(
            profile_url,
            headers={'Authorization': f'Bearer {access}'}
        )
        if response.status_code == 200:
            profile_data = response.json()
            print(f"   ✅ Profile fetched successfully")
            print(f"      Display Alias: {profile_data.get('display_alias')}")
            print(f"      Faculty: {profile_data.get('faculty')}")
        else:
            print(f"   ❌ Failed: {response.status_code}")
            print(f"      {response.json()}")
    except Exception as e:
        print(f"   ❌ ERROR: {str(e)}")


if __name__ == "__main__":
    print("\n" + "="*70)
    print(" 401 Unauthorized /api/v1/profiles/me/ Debug Tests")
    print(f" {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*70)
    
    try:
        test_profile_endpoint()
        test_token_flow()
        
        print("\n" + "="*70)
        print(" ✅ All Debug Tests Completed")
        print("="*70 + "\n")
        
    except Exception as e:
        print(f"\n❌ TEST ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
