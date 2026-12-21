"""Training mechanics, checked on generated rows (test fixtures, not a dataset)."""

import numpy as np
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from sklearn.dummy import DummyRegressor

from app.main import app
from app.schemas.prediction import PredictionRequest
from app.services.model_service import ModelService, get_model_service
from app.services.prediction_service import describe_model, make_prediction
from ml.preprocessing import build_preprocessor
from ml.train import save_artifacts, train


def fake_listings(rows: int = 120) -> pd.DataFrame:
    random = np.random.default_rng(0)
    area = random.uniform(3, 20, rows)
    return pd.DataFrame(
        {
            "city": random.choice(["Lahore", "Karachi"], rows),
            "location": random.choice(["A", "B"], rows),
            "property_type": random.choice(["House", "Flat"], rows),
            "area_marla": area,
            "bedrooms": random.integers(1, 6, rows).astype(float),
            "bathrooms": random.integers(1, 6, rows).astype(float),
            "price": area * 1_000_000 + random.normal(0, 100_000, rows),
        }
    )


@pytest.fixture(scope="module")
def result():
    return train(fake_listings(), n_iter=1, folds=3, n_jobs=1)


def test_rare_locations_share_one_column():
    data = fake_listings(40)
    data.loc[0, "location"] = "Only once"

    names = build_preprocessor().fit(data).get_feature_names_out()

    assert not any("Only once" in name for name in names)


def test_every_algorithm_is_compared_with_and_without_log_price(result):
    compared = {(row["model"], row["log_target"]) for row in result.metadata["comparison"]}

    algorithms = ["linear_regression", "decision_tree", "random_forest", "gradient_boosting"]
    assert compared == {(name, log) for name in algorithms for log in (False, True)}


def test_winner_has_the_lowest_cross_validation_rmse(result):
    best = min(result.metadata["comparison"], key=lambda row: row["rmse"])

    assert result.metadata["model_name"] == best["model"]
    assert result.metadata["log_target"] == best["log_target"]


def test_final_scores_come_from_rows_kept_out_of_training(result):
    assert result.metadata["train_rows"] == 96
    assert result.metadata["test_rows"] == 24
    assert set(result.metadata["metrics"]) == {"mae", "mse", "rmse", "r2"}


def test_saved_model_answers_the_api(result, tmp_path):
    service = ModelService(tmp_path / "model.joblib", tmp_path / "meta.json")
    save_artifacts(result, tmp_path / "model.joblib", tmp_path / "meta.json")
    request = PredictionRequest(
        city="Lahore", location="Never seen", property_type="House",
        area_marla=10, bedrooms=3, bathrooms=3,
    )

    response = make_prediction(request, service)

    assert response.predicted_price == pytest.approx(10_000_000, rel=0.3)
    assert response.model_name == result.metadata["model_name"]
    assert describe_model(service).metrics == result.metadata["metrics"]


def test_impossible_price_is_refused_instead_of_shown(tmp_path):
    class NegativeModel(DummyRegressor):
        def predict(self, X):
            return np.full(len(X), -5_000_000.0)

    service = ModelService(tmp_path / "model.joblib", tmp_path / "meta.json")
    service._model = NegativeModel()
    app.dependency_overrides[get_model_service] = lambda: service
    try:
        response = TestClient(app).post(
            "/api/predict",
            json={"city": "Lahore", "location": "AB", "property_type": "House",
                  "area_marla": 10, "bedrooms": 3, "bathrooms": 3},
        )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 422
    assert "cannot estimate" in response.json()["detail"]


def test_model_info_reports_the_typical_error(result, tmp_path):
    service = ModelService(tmp_path / "model.joblib", tmp_path / "meta.json")
    save_artifacts(result, tmp_path / "model.joblib", tmp_path / "meta.json")

    info = describe_model(service)

    assert info.typical_percent_error == result.metadata["typical_percent_error"]
