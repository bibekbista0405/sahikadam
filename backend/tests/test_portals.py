from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_portal_registry_is_available_and_unverified_by_default():
    response = client.get("/api/v1/portals")
    assert response.status_code == 200
    assert len(response.json()) >= 3
    assert all(item["verification_status"] == "needs_verification" for item in response.json())


def test_known_portal_can_be_resolved():
    response = client.get("/api/v1/portals/resolve", params={"host": "nepalpassport.gov.np"})
    assert response.status_code == 200
    assert response.json()["id"] == "passport"


def test_unknown_portal_is_not_assumed_official():
    response = client.get("/api/v1/portals/resolve", params={"host": "example.com"})
    assert response.status_code == 404
