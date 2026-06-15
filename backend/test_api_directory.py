import requests
import json

BASE_URL = "http://127.0.0.1:8000"

def test_api():
    # 1. Login
    login_data = {
        "username": "testuser7890",
        "password": "password123"
    }
    
    try:
        res = requests.post(f"{BASE_URL}/api/auth/login", data=login_data)
        if res.status_code != 200:
            print(f"Login failed: {res.status_code} - {res.text}")
            return
        
        token_data = res.json()
        token = token_data["access_token"]
        print("Login successful! Token acquired.")
        
        # 2. Get students directory
        headers = {
            "Authorization": f"Bearer {token}"
        }
        res_dir = requests.get(f"{BASE_URL}/api/students?skip=0&limit=10", headers=headers)
        print(f"API Directory Status Code: {res_dir.status_code}")
        print("API Directory Response JSON:")
        print(json.dumps(res_dir.json(), indent=2))
        
    except Exception as e:
        print(f"Error testing API: {e}")

if __name__ == "__main__":
    test_api()
