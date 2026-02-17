import requests

# Test data
email = "npooja2003143@gmail.com"
password = "password123"

def test_login_flow():
    results = []
    try:
        # 1. Login
        data = {
            "username": email,
            "password": password
        }
        res = requests.post("http://localhost:8000/api/v1/auth/login", data=data)
        results.append(f"Login Status: {res.status_code}")
        
        if res.status_code == 200:
            token_data = res.json()
            token = token_data.get("access_token")
            results.append(f"Token received: {token[:15]}...")
            
            # 2. Get me
            headers = {"Authorization": f"Bearer {token}"}
            me_res = requests.get("http://localhost:8000/api/v1/auth/me", headers=headers)
            results.append(f"Get Me Status: {me_res.status_code}")
            results.append(f"User Data: {me_res.json()}")
        else:
            results.append(f"Login Error: {res.text}")
            
    except Exception as e:
        results.append(f"Test Error: {e}")
    
    with open("test_results.txt", "w") as f:
        f.write("\n".join(results))

if __name__ == "__main__":
    test_login_flow()
