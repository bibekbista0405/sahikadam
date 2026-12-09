from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_guidance_returns_contextual_bilingual_next_step_without_values():
    response = client.post("/api/v1/guidance/next", json={
        "language": "en", "category": "passport", "fields": [
            {"id": 0, "label": "Date of birth", "kind": "date", "required": True},
            {"id": 1, "label": "Email address", "kind": "email"},
            {"id": 2, "label": "Choose district", "kind": "dropdown", "options": ["Kaski", "Rupandehi"]}
        ]
    })
    assert response.status_code == 200
    data = response.json()
    assert data["total_fields"] == 3
    assert "Bikram Sambat" in data["guidance"][0]["before_you_continue_en"]
    assert data["guidance"][1]["what_it_means_ne"]
    assert data["guidance"][0]["required"] is True
    assert "entered answers are not accepted" in data["limitations"][1]

def test_guidance_rejects_too_many_fields():
    response = client.post("/api/v1/guidance/next", json={"fields": [{"id": i} for i in range(101)]})
    assert response.status_code == 422
