from flask import Flask
from flask_cors import CORS
from backend.db import db, init_db
from backend.routes.comments import comments_bp
from backend.routes.tasks import tasks_bp

def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_mapping(
        SQLALCHEMY_DATABASE_URI=(test_config.get("DATABASE_URI") if test_config else "sqlite:///app.db"),
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        JSON_SORT_KEYS=False,
    )
    CORS(app)
    db.init_app(app)
    with app.app_context():
        init_db()
    app.register_blueprint(tasks_bp, url_prefix="/api")
    app.register_blueprint(comments_bp, url_prefix="/api")
    return app

if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
