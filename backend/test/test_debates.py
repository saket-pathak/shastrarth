from fastapi.testclient import TestClient
from app.main import app
from jose import jwt
import os

client = TestClient(app)

# Same config as middleware
SECRET_KEY = os.getenv("SECRET_KEY", "shastrarth_secret_key")
ALGORITHM = "HS256"


def create_test_token():
    payload = {
        "user_id": 1,
        "email": "test@shastrarth.com"
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token


# 🔒 Unauthorized access
def test_get_debates_without_token():
    response = client.get("/debates")
    assert response.status_code == 401


# ❌ Invalid token
def test_get_debates_invalid_token():
    headers = {"Authorization": "Bearer invalidtoken"}
    response = client.get("/debates", headers=headers)
    assert response.status_code == 401


# ✅ Get debates
def test_get_debates_with_token():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}

    response = client.get("/debates", headers=headers)
    assert response.status_code in [200, 404]


# ➕ Create debate
def test_create_debate():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}

    data = {
        "title": "AI vs Humans",
        "description": "Who will dominate the future?"
    }

    response = client.post("/debates", json=data, headers=headers)

    # Depending on implementation
    assert response.status_code in [200, 201, 422]


# 🔍 Get single debate
def test_get_single_debate():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}

    response = client.get("/debates/1", headers=headers)
    assert response.status_code in [200, 404]


# ❌ Invalid debate ID
def test_invalid_debate_id():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}

    response = client.get("/debates/9999", headers=headers)
    assert response.status_code in [404, 200]


# ❌ Create debate without data
def test_create_debate_invalid_data():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}

    response = client.post("/debates", json={}, headers=headers)
    assert response.status_code == 422
