def test_create_and_list_task(client, auth_headers):
    response = client.post(
        "/tasks", json={"title": "Write tests", "priority": "high"}, headers=auth_headers
    )
    assert response.status_code == 201
    task = response.json()
    assert task["title"] == "Write tests"
    assert task["status"] == "todo"

    response = client.get("/tasks", headers=auth_headers)
    assert response.status_code == 200
    assert len(response.json()) == 1


def test_update_task_status(client, auth_headers):
    created = client.post("/tasks", json={"title": "Ship feature"}, headers=auth_headers).json()
    response = client.put(
        f"/tasks/{created['id']}", json={"status": "done"}, headers=auth_headers
    )
    assert response.status_code == 200
    assert response.json()["status"] == "done"


def test_delete_task(client, auth_headers):
    created = client.post("/tasks", json={"title": "Temp task"}, headers=auth_headers).json()
    response = client.delete(f"/tasks/{created['id']}", headers=auth_headers)
    assert response.status_code == 204

    response = client.get("/tasks", headers=auth_headers)
    assert response.json() == []


def test_tasks_require_auth(client):
    response = client.get("/tasks")
    assert response.status_code == 401


def test_cannot_access_another_users_task(client):
    client.post("/auth/register", json={"email": "u1@x.com", "password": "password123"})
    token1 = client.post(
        "/auth/login", data={"username": "u1@x.com", "password": "password123"}
    ).json()["access_token"]

    client.post("/auth/register", json={"email": "u2@x.com", "password": "password123"})
    token2 = client.post(
        "/auth/login", data={"username": "u2@x.com", "password": "password123"}
    ).json()["access_token"]

    created = client.post(
        "/tasks", json={"title": "Private"}, headers={"Authorization": f"Bearer {token1}"}
    ).json()

    response = client.put(
        f"/tasks/{created['id']}",
        json={"status": "done"},
        headers={"Authorization": f"Bearer {token2}"},
    )
    assert response.status_code == 404
