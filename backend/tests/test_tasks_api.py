def test_task_crud_flow(client):
    rv = client.post("/api/tasks", json={"title": "A", "description":"d"})
    assert rv.status_code == 201
    t = rv.get_json()
    tid = t["id"]

    rv = client.get(f"/api/tasks/{tid}")
    assert rv.status_code == 200
    assert rv.get_json()["title"] == "A"

    rv = client.get("/api/tasks")
    assert rv.status_code == 200
    assert any(item["id"] == tid for item in rv.get_json())

    rv = client.put(f"/api/tasks/{tid}", json={"status":"done","title":"B"})
    assert rv.status_code == 200
    assert rv.get_json()["status"] == "done"
    assert rv.get_json()["title"] == "B"

    rv = client.delete(f"/api/tasks/{tid}")
    assert rv.status_code == 204
