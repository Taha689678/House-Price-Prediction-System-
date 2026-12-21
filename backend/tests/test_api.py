from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.model_service import ModelService, get_model_service

VALID_REQUEST = {
    "city": "Lahore",
    "location": "Example Block",
    "property_type": "House",
    "area_marla": 5,
    "bedrooms": 3,
    "bathrooms": 3,
}


@pytest.fixture
def client(tmp_path: Path):
    """API client that never sees a real model, whatever is in saved_models/."""
    service = ModelService(tmp_path / "missing.joblib", tmp_path / "missing.json")
    app.dependency_overrides[get_model_service] = lambda: service
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_predict_without_model_returns_clear_error(client):
    response = client.post("/api/predict", json=VALID_REQUEST)
    assert response.status_code == 503
    assert "training is required" in response.json()["detail"].lower()


def test_predict_rejects_invalid_input(client):
    response = client.post("/api/predict", json={**VALID_REQUEST, "area_marla": -1})
    assert response.status_code == 422


def test_model_info_without_model(client):
    response = client.get("/api/model-info")
    assert response.status_code == 200
    assert response.json()["available"] is False


def test_cors_allows_only_configured_origins(client):
    allowed = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    blocked = client.get("/api/health", headers={"Origin": "http://evil.example"})
    assert allowed.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert "access-control-allow-origin" not in blocked.headers


@pytest.mark.parametrize(
    "changes",
    [
        {"city": "Peshawar"},
        {"property_type": "Castle"},
        {"area_marla": 401},
        {"bedrooms": 0},
        {"bathrooms": 13},
        {"floors": 2},
    ],
)
def test_predict_rejects_values_the_dataset_does_not_cover(client, changes):
    response = client.post("/api/predict", json={**VALID_REQUEST, **changes})
    assert response.status_code == 422
