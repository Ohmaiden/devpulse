def test_register_creates_user(client):
    response = client.post("/auth/register", json={"email": "a@b.com", "password": "password123"})
    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "a@b.com"
    assert "hashed_password" not in body


def test_register_duplicate_email_rejected(client):
    client.post("/auth/register", json={"email": "a@b.com", "password": "password123"})
    response = client.post("/auth/register", json={"email": "a@b.com", "password": "different123"})
    assert response.status_code == 400


def test_login_success_returns_token(client):
    client.post("/auth/register", json={"email": "a@b.com", "password": "password123"})
    response = client.post("/auth/login", data={"username": "a@b.com", "password": "password123"})
    assert response.status_code == 200
    assert "access_token" in response.json()


def test_login_wrong_password_rejected(client):
    client.post("/auth/register", json={"email": "a@b.com", "password": "password123"})
    response = client.post("/auth/login", data={"username": "a@b.com", "password": "wrongpass"})
    assert response.status_code == 401


def test_me_requires_valid_token(client, auth_headers):
    response = client.get("/auth/me", headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["email"] == "test@example.com"


def test_me_rejects_missing_token(client):
    response = client.get("/auth/me")
    assert response.status_code == 401
