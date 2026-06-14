from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_public_route_access():
    response = client.get("/")
    assert response.status_code in [200, 404]

def test_without_token():
    response = client.get("/protected")
    assert response.status_code == 401

def test_invalid_token():
    headers = {
        "Authorization": "Bearer invalidtoken123"
    }
    response = client.get("/protected", headers=headers)
    assert response.status_code == 401

def test_wrong_auth_scheme():
    headers = {
        "Authorization": "Basic abc123"
    }
    response = client.get("/protected", headers=headers)
    assert response.status_code == 401

def test_empty_auth_header():
    headers = {
        "Authorization": ""
    }
    response = client.get("/protected", headers=headers)
    assert response.status_code == 401

def test_login_rate_limiting():
    from app.utils.rate_limit import login_limiter
    login_limiter.history.clear()  # Reset rate limiter state for isolated test
    
    for _ in range(5):
        response = client.post("/auth/login", json={"email": "wrong@example.com", "password": "password"})
        assert response.status_code == 401
        
    response = client.post("/auth/login", json={"email": "wrong@example.com", "password": "password"})
    assert response.status_code == 429
    assert response.json()["detail"] == "Too many login attempts. Please try again in 1 minute."
    
    # Clean up state afterwards
    login_limiter.history.clear()
