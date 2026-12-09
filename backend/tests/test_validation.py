from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_services_list():
    response = client.get("/api/v1/services")
    assert response.status_code == 200
    assert any(item["id"] == "passport" for item in response.json())

def test_short_name_returns_issue():
    response = client.post("/api/v1/validate/name", json={"full_name": "A", "language": "en"})
    assert response.status_code == 200
    assert response.json()[0]["code"] == "NAME_TOO_SHORT"


def test_service_ids_are_consistent_and_detail_is_available():
    response = client.get("/api/v1/services/passport")
    assert response.status_code == 200
    assert response.json()["id"] == "passport"
    assert response.json()["verification_status"] == "needs_verification"

def test_unknown_service_returns_404():
    response = client.get("/api/v1/services/not-a-service")
    assert response.status_code == 404
