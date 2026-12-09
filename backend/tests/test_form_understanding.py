from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_form_understanding_groups_bilingual_fields_without_values():
    response = client.post("/api/v1/forms/understand", json={
        "language": "en",
        "page_title": "Sample application",
        "category": "general",
        "fields": [
            {"id": 0, "label": "Full name", "kind": "text", "required": True},
            {"id": 1, "label": "Mobile number", "kind": "tel"},
            {"id": 2, "label": "जन्म मिति", "kind": "date"}
        ]
    })
    assert response.status_code == 200
    data = response.json()
    assert data["field_count"] == 3
    assert {field["group_id"] for field in data["fields"]} == {"name", "contact", "date"}
    assert data["fields"][0]["explanation_ne"]
    assert "No entered field values" in data["limitations"][2]


def test_form_understanding_rejects_oversized_field_list():
    response = client.post("/api/v1/forms/understand", json={
        "fields": [{"id": i, "label": "Field"} for i in range(101)]
    })
    assert response.status_code == 422
