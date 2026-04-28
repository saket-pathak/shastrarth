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
