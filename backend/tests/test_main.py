from fastapi.testclient import TestClient
from fastapi_csrf_protect import CsrfProtect
from app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/health")
    assert response.status_code == 200
    