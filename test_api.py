import urllib.request
import json
import uuid

data = json.dumps({
    "name": "Prof Test",
    "email": f"test_{uuid.uuid4().hex[:6]}@test.com",
    "password": "pwd",
    "role": "professor",
    "student_id": f"PROF-{uuid.uuid4().hex[:6]}"
}).encode()
req = urllib.request.Request("http://localhost:8000/auth/register", data=data, headers={"Content-Type": "application/json"})
try:
    with urllib.request.urlopen(req) as response:
        print("Success:", response.read().decode())
except Exception as e:
    print("Error:", e.read().decode() if hasattr(e, 'read') else str(e))
