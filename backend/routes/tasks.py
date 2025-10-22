from flask import Blueprint, request, jsonify, abort
from backend.db import db
from backend.models import Task
from backend.schemas import serialize_task

tasks_bp = Blueprint("tasks", __name__)

@tasks_bp.route("/tasks", methods=["GET"])
def list_tasks():
    tasks = Task.query.order_by(Task.created_at.desc()).all()
    return jsonify([serialize_task(t) for t in tasks])

@tasks_bp.route("/tasks/<int:task_id>", methods=["GET"])
def get_task(task_id):
    task = Task.query.get_or_404(task_id)
    return jsonify(serialize_task(task))

@tasks_bp.route("/tasks", methods=["POST"])
def create_task():
    data = request.get_json(silent=True) or {}
    title = data.get("title")
    if not title:
        abort(400, description="title is required")
    task = Task(title=title, description=data.get("description",""), status=data.get("status","open"))
    db.session.add(task)
    db.session.commit()
    return jsonify(serialize_task(task)), 201

@tasks_bp.route("/tasks/<int:task_id>", methods=["PUT", "PATCH"])
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.get_json(silent=True) or {}
    if "title" in data:
        if not data["title"]:
            abort(400, description="title cannot be empty")
        task.title = data["title"]
    if "description" in data:
        task.description = data["description"]
    if "status" in data:
        task.status = data["status"]
    db.session.commit()
    return jsonify(serialize_task(task))

@tasks_bp.route("/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return "", 204
