from flask import Blueprint, request, jsonify, abort
from backend.db import db
from backend.models import Task, Comment
from backend.schemas import serialize_comment

comments_bp = Blueprint("comments", __name__)

@comments_bp.route("/tasks/<int:task_id>/comments", methods=["GET"])
def list_comments(task_id):
    task = Task.query.get_or_404(task_id)
    return jsonify([serialize_comment(c) for c in task.comments])

@comments_bp.route("/tasks/<int:task_id>/comments", methods=["POST"])
def create_comment(task_id):
    Task.query.get_or_404(task_id)
    data = request.get_json(silent=True) or {}
    author = data.get("author")
    body = data.get("body")
    if not author or not body:
        abort(400, description="author and body are required")
    comment = Comment(task_id=task_id, author=author, body=body)
    db.session.add(comment)
    db.session.commit()
    return jsonify(serialize_comment(comment)), 201

@comments_bp.route("/comments/<int:comment_id>", methods=["GET"])
def get_comment(comment_id):
    comment = Comment.query.get_or_404(comment_id)
    return jsonify(serialize_comment(comment))

@comments_bp.route("/comments/<int:comment_id>", methods=["PUT", "PATCH"])
def update_comment(comment_id):
    comment = Comment.query.get_or_404(comment_id)
    data = request.get_json(silent=True) or {}
    if "author" in data:
        if not data["author"]:
            abort(400, description="author cannot be empty")
        comment.author = data["author"]
    if "body" in data:
        if not data["body"]:
            abort(400, description="body cannot be empty")
        comment.body = data["body"]
    db.session.commit()
    return jsonify(serialize_comment(comment))

@comments_bp.route("/comments/<int:comment_id>", methods=["DELETE"])
def delete_comment(comment_id):
    comment = Comment.query.get_or_404(comment_id)
    db.session.delete(comment)
    db.session.commit()
    return "", 204
