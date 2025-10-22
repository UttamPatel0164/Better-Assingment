import pytest
from backend.app import create_app
from backend.db import db

@pytest.fixture()
def app():
    app = create_app(test_config={"DATABASE_URI": "sqlite:///:memory:"})
    ctx = app.app_context()
    ctx.push()
    yield app
    db.session.remove()
    ctx.pop()

@pytest.fixture()
def client(app):
    return app.test_client()
