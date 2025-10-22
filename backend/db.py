from flask_sqlalchemy import SQLAlchemy
db = SQLAlchemy()
def init_db():
    from backend.models import Task, Comment  # noqa
    db.create_all()
