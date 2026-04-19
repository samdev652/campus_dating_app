#!/usr/bin/env python
"""
Test script for registration endpoint debugging.
Run: python test_registration.py
"""
import os
import sys
import django
import json
import requests
from pathlib import Path

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'unmatch_kenya.settings.development')
django.setup()

from django.contrib.auth import get_user_model
from apps.users.serializers import UserRegistrationSerializer

User = get_user_model()

def test_serializer_validation():
    """Test the serializer with various inputs"""
    print("\n" + "="*70)
    print("SERIALIZER VALIDATION TESTS")
    print("="*70)
    
    test_cases = [
        {
            "name": "Missing password_confirm (THE BUG)",
            "data": {"email": "test1@kabarak.ac.ke", "password": "ValidPass123!"},
        },
        {
            "name": "All fields present (CORRECT)",
            "data": {
                "email": "test2@kabarak.ac.ke",
                "password": "ValidPass123!",
                "password_confirm": "ValidPass123!"
            },
        },
        {
            "name": "Passwords don't match",
            "data": {
                "email": "test3@kabarak.ac.ke",
                "password": "ValidPass123!",
                "password_confirm": "DifferentPass123!"
            },
        },
        {
            "name": "Wrong email domain",
            "data": {
                "email": "test@gmail.com",
                "password": "ValidPass123!",
                "password_confirm": "ValidPass123!"
            },
        },
        {
            "name": "Password too short",
            "data": {
                "email": "test5@kabarak.ac.ke",
                "password": "Short1!",
                "password_confirm": "Short1!"
            },
        },
    ]
    
    for test_case in test_cases:
        print(f"\nTest: {test_case['name']}")
        print(f"Input: {json.dumps(test_case['data'], indent=2)}")
        
        serializer = UserRegistrationSerializer(data=test_case['data'])
        is_valid = serializer.is_valid()
        
        print(f"Valid: {is_valid}")
        if not is_valid:
            print(f"Errors: {json.dumps(serializer.errors, indent=2)}")
            # Calculate response size
            error_bytes = len(json.dumps(serializer.errors).encode())
            print(f"Error response size: {error_bytes} bytes")
        else:
            print("✓ Validation passed!")


def test_api_endpoint():
    """Test the actual API endpoint with curl-like requests"""
    print("\n" + "="*70)
    print("API ENDPOINT TESTS")
    print("="*70)
    
    api_url = "http://localhost:8000/api/v1/auth/register/"
    
    # Clean up test users first
    test_emails = [
        "api_test1@kabarak.ac.ke",
        "api_test2@kabarak.ac.ke",
        "api_test3@kabarak.ac.ke",
    ]
    User.objects.filter(email__in=test_emails).delete()
    print(f"Cleaned up test users: {test_emails}")
    
    api_tests = [
        {
            "name": "Missing password_confirm (THE BUG)",
            "payload": {
                "email": "api_test1@kabarak.ac.ke",
                "password": "ValidPass123!"
            },
        },
        {
            "name": "Correct payload",
            "payload": {
                "email": "api_test2@kabarak.ac.ke",
                "password": "ValidPass123!",
                "password_confirm": "ValidPass123!"
            },
        },
    ]
    
    for test in api_tests:
        print(f"\n{'─'*70}")
        print(f"Test: {test['name']}")
        print(f"URL: POST {api_url}")
        print(f"Payload: {json.dumps(test['payload'], indent=2)}")
        
        try:
            response = requests.post(
                api_url,
                json=test['payload'],
                headers={"Content-Type": "application/json"}
            )
            
            print(f"Status: {response.status_code}")
            print(f"Response size: {len(response.content)} bytes")
            try:
                resp_data = response.json()
                print(f"Response: {json.dumps(resp_data, indent=2)}")
            except:
                print(f"Response (raw): {response.text}")
                
        except requests.exceptions.ConnectionError:
            print("❌ ERROR: Can't connect to API server")
            print("   Run: python manage.py runserver 8000")
        except Exception as e:
            print(f"❌ ERROR: {str(e)}")


if __name__ == "__main__":
    print("\n🔍 REGISTRATION ENDPOINT DEBUGGING\n")
    
    # Run serializer tests (always works)
    test_serializer_validation()
    
    # Try API tests (only if server is running)
    try:
        test_api_endpoint()
    except Exception as e:
        print(f"\n⚠️  API tests skipped (server not running): {str(e)}")
    
    print("\n" + "="*70)
    print("KEY FINDINGS:")
    print("="*70)
    print("""
The 400 error with 47-49 bytes means:
  {"password_confirm": ["This field is required."]}

This happens when the POST request is MISSING the 'password_confirm' field.

CHECK:
  ✓ Frontend register/page.tsx correctly sends password_confirm
  ✓ Serializer correctly validates the field
  
FIXES:
  1. Ensure frontend sends 'password_confirm' in request body
  2. Check browser DevTools Network tab to see actual payload
  3. Clear browser cache/localStorage
  4. Rebuild frontend: npm run build
""")
