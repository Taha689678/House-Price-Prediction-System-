"""The whole prediction flow with the published model.

Skipped on a computer that has not trained one.
"""

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.model_service import get_model_service

pytestmark = pytest.mark.skipif(
    not get_model_service().is_available, reason="no published model on this computer"
)

client = TestClient(app)


def first_request() -> dict:
    """Build a request the way the form does: from what the API offers."""
    supported = client.get("/api/model-info").json()["supported"]
    city = "Lahore"
    listing = client.get("/api/localities", params={"city": city}).json()
    busiest = max(listing["localities"], key=lambda item: item["listings"])
    assert "House" in supported[city]
    return {"city": city, "location": busiest["name"], "property_type": "House",
            "area_marla": 10, "bedrooms": 4, "bathrooms": 4}


def test_every_offered_city_and_type_can_be_priced():
    supported = client.get("/api/model-info").json()["supported"]
    sizes = {"House": 10, "Flat": 5, "Farm House": 80, "Penthouse": 10}
    for city, kinds in supported.items():
        localities = client.get("/api/localities", params={"city": city}).json()["localities"]
        name = max(localities, key=lambda item: item["listings"])["name"]
        for kind in kinds:
            response = client.post("/api/predict", json={
                "city": city, "location": name, "property_type": kind,
                "area_marla": sizes[kind], "bedrooms": 3, "bathrooms": 3})
            assert response.status_code == 200, (city, kind, response.json())
            assert response.json()["predicted_price"] > 1_000_000


def test_spelling_does_not_change_the_price():
    request = first_request()
    exact = client.post("/api/predict", json=request).json()
    messy = client.post(
        "/api/predict", json={**request, "location": f"  {request['location'].upper()}  "}
    ).json()

    assert messy["predicted_price"] == exact["predicted_price"]


def test_a_bigger_house_is_never_cheaper_when_the_model_guarantees_it():
    info = client.get("/api/model-info").json()
    if not info["model_name"].endswith("monotonic"):
        pytest.skip("the selected model does not guarantee this")
    request = first_request()
    prices = [
        client.post("/api/predict", json={**request, "area_marla": area}).json()["predicted_price"]
        for area in (3, 5, 10, 20, 40)
    ]

    assert prices == sorted(prices)


def test_gibberish_locality_is_refused():
    response = client.post("/api/predict", json={**first_request(), "location": "zzzz qqq"})

    assert response.status_code == 422
