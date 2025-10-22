def test_comment_crud_flow(client):
    rv = client.post("/api/tasks", json={"title": "Test Task"})
    assert rv.status_code == 201
    task_id = rv.get_json()["id"]

    rv = client.get(f"/api/tasks/{task_id}/comments")
    assert rv.status_code == 200
    assert rv.get_json() == []

    rv = client.post(f"/api/tasks/{task_id}/comments", json={"author":"uttam","body":"first!"})
    assert rv.status_code == 201
    c = rv.get_json()
    comment_id = c["id"]
    assert c["author"] == "uttam"

    rv = client.get(f"/api/comments/{comment_id}")
    assert rv.status_code == 200
    assert rv.get_json()["body"] == "first!"

    rv = client.put(f"/api/comments/{comment_id}", json={"body":"edited"})
    assert rv.status_code == 200
    assert rv.get_json()["body"] == "edited"

    rv = client.get(f"/api/tasks/{task_id}/comments")
    assert rv.status_code == 200
    assert len(rv.get_json()) == 1

    rv = client.delete(f"/api/comments/{comment_id}")
    assert rv.status_code == 204

    rv = client.get(f"/api/tasks/{task_id}/comments")
    assert rv.status_code == 200
    assert rv.get_json() == []
