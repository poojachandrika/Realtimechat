import urllib.request
import urllib.parse
import json

# Test data (manually reset in previous step)
email = "npooja2003143@gmail.com"
password = "password123"
base_url = "http://localhost:8000/api/v1"

def test_login_flow():
    results = []
    try:
        # 1. Login
        login_url = f"{base_url}/auth/login"
        # OAuth2PasswordRequestForm expects urlencoded data
        data = urllib.parse.urlencode({
            "username": email,
            "password": password
        }).encode("utf-8")
        
        req = urllib.request.Request(login_url, data=data, method="POST")
        req.add_header("Content-Type", "application/x-www-form-urlencoded")
        
        print(f"DEBUG: Attempting login for {email}...")
        with urllib.request.urlopen(req) as res:
            login_data = json.loads(res.read().decode("utf-8"))
            token = login_data.get("access_token")
            results.append(f"Login Status: {res.getcode()}")
            results.append(f"Token: {token[:15]}...")
            
            # 2. Get Current User Info (/auth/me)
            me_url = f"{base_url}/auth/me"
            req_me = urllib.request.Request(me_url)
            req_me.add_header("Authorization", f"Bearer {token}")
            
            print(f"DEBUG: Attempting /auth/me with token...")
            with urllib.request.urlopen(req_me) as res_me:
                me_data = json.loads(res_me.read().decode("utf-8"))
                results.append(f"Get Me Status: {res_me.getcode()}")
                results.append(f"User Data: {me_data}")
                
    except Exception as e:
        results.append(f"Test Error: {e}")
        if hasattr(e, 'read'):
            error_details = e.read().decode('utf-8')
            results.append(f"Response Error Body: {error_details}")
    
    with open("test_results.txt", "w") as f:
        f.write("\n".join(results))

if __name__ == "__main__":
    test_login_flow()
