"""API behaviour, with a stand-in model and a made-up catalogue (test fixtures)."""

import json
from pathlib import Path

import joblib
import pytest
from fastapi.testclient import TestClient
from sklearn.dummy import DummyRegressor

from app.main import app
from app.services.model_service import ModelService, get_model_service
from ml.features import FEATURE_COLUMNS

VALID_REQUEST = {
    "city": "Lahore",
    "location": "DHA Defence",
    "property_type": "House",
    "area_marla": 10,
    "bedrooms": 4,
    "bathrooms": 4,
}

METADATA = {
    "model_version": "test-1",
    "model_name": "stand_in",
    "features": FEATURE_COLUMNS,
    "trained_at": "2026-12-01T00:00:00+00:00",
    "metrics": {"mae": 1.0, "median_percent_error": 12.0},
    "comparison": [],
    "feature_importance": {},
    "evaluation": {
        "by_city": {"Lahore": {"median_percent_error": 11.0}},
        "range": {"low_factor": 0.8, "high_factor": 1.25, "test_coverage_percent": 80.0},
    },
    "data": {"rows": 300, "first_date": "2026-09-01", "last_date": "2026-11-27"},
    "coverage": {"Lahore": {"House": 200, "Flat": 3}, "Karachi": {"House": 80}},
    "area_limits": {"House": [2, 100], "Flat": [1, 30]},
    "catalogue": {
        "Lahore": {
            "DHA Defence": {"listings": 150, "types": {"House": 148, "Flat": 2},
                            "sublocations": {"DHA Phase 6": 60}},
            "Johar Town": {"listings": 5, "types": {"House": 5}, "sublocations": {}},
        },
        "Karachi": {
            "Gulshan-e-Iqbal": {"listings": 80, "types": {"House": 80}, "sublocations": {}},
        },
    },
}


def make_client(folder: Path, price: float = 50_000_000, metadata: dict = METADATA):
    model = DummyRegressor(strategy="constant", constant=price).fit([[0]], [price])
    joblib.dump(model, folder / "model.joblib")
    (folder / "meta.json").write_text(json.dumps(metadata), encoding="utf-8")
    service = ModelService(folder / "model.joblib", folder / "meta.json")
    app.dependency_overrides[get_model_service] = lambda: service
    return TestClient(app)


@pytest.fixture
def client(tmp_path: Path):
    yield make_client(tmp_path)
    app.dependency_overrides.clear()


@pytest.fixture
def no_model(tmp_path: Path):
    service = ModelService(tmp_path / "missing.joblib", tmp_path / "missing.json")
    app.dependency_overrides[get_model_service] = lambda: service
    yield TestClient(app)
    app.dependency_overrides.clear()


def post(client, **changes):
    return client.post("/api/predict", json={**VALID_REQUEST, **changes})


def test_health(client):
    assert client.get("/api/health").json()["status"] == "ok"


def test_valid_prediction_carries_version_dates_range_and_warnings(client):
    body = post(client).json()

    assert body["predicted_price"] == 50_000_000
    assert (body["price_low"], body["price_high"]) == (40_000_000, 62_500_000)
    assert body["currency"] == "PKR"
    assert body["model_version"] == "test-1"
    assert (body["data_first_date"], body["data_last_date"]) == ("2026-09-01", "2026-11-27")
    assert body["typical_percent_error"] == 11.0
    assert body["locality_listings"] == 150
    assert any("asking price" in warning.lower() for warning in body["warnings"])


def test_locality_is_returned_in_its_stored_spelling(client):
    body = post(client, location="  dha   defence ", sublocation="dha phase 6").json()

    assert (body["location"], body["sublocation"]) == ("DHA Defence", "DHA Phase 6")


def test_unknown_locality_is_refused_with_suggestions(client):
    response = post(client, location="DHA Defense")

    assert response.status_code == 422
    assert response.json()["suggestions"] == ["DHA Defence"]


def test_locality_from_another_city_is_refused(client):
    response = post(client, location="Gulshan-e-Iqbal")

    assert response.status_code == 422
    assert "Karachi" in response.json()["detail"]


@pytest.mark.parametrize(
    "changes, words",
    [
        ({"property_type": "Flat"}, "not enough"),
        ({"city": "Faisalabad"}, "not enough"),
        ({"area_marla": 300}, "between"),
        ({"area_marla": 2, "bedrooms": 9}, "bedrooms"),
    ],
)
def test_requests_outside_the_data_are_refused(client, changes, words):
    response = post(client, **changes)

    assert response.status_code == 422
    assert words in response.json()["detail"].lower()


@pytest.mark.parametrize(
    "changes",
    [{"city": "Peshawar"}, {"property_type": "Castle"}, {"area_marla": -1}, {"area_marla": 0},
     {"area_marla": 401}, {"bedrooms": 0}, {"bathrooms": 13}, {"floors": 2}, {"location": ""}],
)
def test_invalid_values_are_rejected(client, changes):
    assert post(client, **changes).status_code == 422


def test_missing_field_is_rejected(client):
    request = {k: v for k, v in VALID_REQUEST.items() if k != "city"}

    assert client.post("/api/predict", json=request).status_code == 422


def test_locality_with_few_listings_is_flagged(client):
    warnings = post(client, location="Johar Town").json()["warnings"]

    assert any("only 5" in warning.lower() for warning in warnings)


@pytest.mark.parametrize("price", [-5_000_000, 200_000])
def test_impossible_price_is_refused_instead_of_shown(tmp_path, price):
    response = post(make_client(tmp_path, price=price))
    app.dependency_overrides.clear()

    assert response.status_code == 422
    assert "cannot estimate" in response.json()["detail"]


def test_model_from_an_older_layout_is_reported_as_incompatible(tmp_path):
    old = {**METADATA, "features": ["area_marla", "city"]}
    response = post(make_client(tmp_path, metadata=old))
    app.dependency_overrides.clear()

    assert response.status_code == 503
    assert "retrain" in response.json()["detail"].lower()


def test_localities_are_listed_for_a_city(client):
    body = client.get("/api/localities", params={"city": "Lahore"}).json()

    assert [item["name"] for item in body["localities"]] == ["DHA Defence", "Johar Town"]
    assert body["localities"][0]["sublocations"] == ["DHA Phase 6"]
    assert body["property_types"] == ["House"]


def test_model_info_reports_data_and_evaluation(client):
    body = client.get("/api/model-info").json()

    assert body["available"] is True
    assert body["model_version"] == "test-1"
    assert body["data"]["last_date"] == "2026-11-27"
    assert body["coverage"]["Lahore"]["House"] == 200
    assert body["supported"] == {"Lahore": ["House"], "Karachi": ["House"]}
    assert "catalogue" not in body


def test_without_a_model_the_api_says_so(no_model):
    assert post(no_model).status_code == 503
    assert no_model.get("/api/localities", params={"city": "Lahore"}).status_code == 503
    assert no_model.get("/api/model-info").json()["available"] is False


def test_cors_allows_only_configured_origins(client):
    allowed = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    blocked = client.get("/api/health", headers={"Origin": "http://evil.example"})

    assert allowed.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert "access-control-allow-origin" not in blocked.headers
