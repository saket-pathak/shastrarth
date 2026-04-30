from fastapi.testclient import TestClient
from app.main import app
from jose import jwt
import os

client = TestClient(app)

# Same config as your auth_middleware
SECRET_KEY = os.getenv("SECRET_KEY", "shastrarth_secret_key")
ALGORITHM = "HS256"


def create_test_token():
    payload = {
        "user_id": 1,
        "email": "test@shastrarth.com"
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token


def test_get_users_without_token():
    response = client.get("/users")
    assert response.status_code == 401


def test_get_users_with_invalid_token():
    headers = {
        "Authorization": "Bearer invalidtoken"
    }
    response = client.get("/users", headers=headers)
    assert response.status_code == 401


def test_get_users_with_valid_token():
    token = create_test_token()
    headers = {
        "Authorization": f"Bearer {token}"
    }
    response = client.get("/users", headers=headers)
    
    
    assert response.status_code in [200, 404]


def test_get_single_user():
    token = create_test_token()
    headers = {
        "Authorization": f"Bearer {token}"
    }
    response = client.get("/users/1", headers=headers)
    
    # Adjust based on your DB
    assert response.status_code in [200, 404]


def test_invalid_user_id():
    token = create_test_token()
    headers = {
        "Authorization": f"Bearer {token}"
    }
    response = client.get("/users/9999", headers=headers)
    
    assert response.status_code in [404, 200]
