"""Training mechanics, checked on generated rows (test fixtures, not a dataset)."""

import json

import joblib
import numpy as np
import pandas as pd
import pytest

from ml.evaluate import regression_metrics
from ml.features import FEATURE_COLUMNS
from ml.models import build_estimator
from ml.predict import predict_price
from ml.preprocessing import add_place_keys, property_groups, split_data
from ml.train import choose_winner, publish_version, save_version, train


def fake_listings(rows: int = 400) -> pd.DataFrame:
    random = np.random.default_rng(0)
    area = random.choice([3.0, 5.0, 8.0, 10.0, 20.0], rows)
    location = random.choice(["A", "B", "C", "D"], rows)
    premium = pd.Series(location).map({"A": 1.0, "B": 1.5, "C": 2.0, "D": 2.5}).to_numpy()
    return pd.DataFrame(
        {
            "city": random.choice(["Lahore", "Karachi"], rows),
            "location": location,
            "sublocation": random.choice(["P1", None], rows),
            "property_type": random.choice(["House", "Flat"], rows),
            "area_marla": area,
            "bedrooms": random.integers(1, 6, rows).astype(float),
            "bathrooms": random.integers(1, 6, rows).astype(float),
            "price": area * premium * 1_000_000 * random.normal(1, 0.05, rows),
            "observed_date": [f"2026-{random.integers(1, 12):02d}-01" for _ in range(rows)],
            "source": "fixture",
        }
    )


@pytest.fixture(scope="module")
def result():
    return train(fake_listings(), search_iterations=1, folds=3, n_jobs=1)


def test_identical_properties_never_straddle_the_split():
    data = fake_listings()

    X_train, X_test, _, _ = split_data(data)

    assert not set(property_groups(X_train)) & set(property_groups(X_test))
    assert len(X_train) + len(X_test) == len(data)


def test_same_locality_name_in_two_cities_stays_separate():
    frame = add_place_keys(
        pd.DataFrame(
            {"city": ["Lahore", "Karachi"], "location": ["DHA", "DHA"],
             "sublocation": [None, None], "property_type": ["House", "House"]}
        )
    )

    assert frame["place"].nunique() == 2


def test_five_algorithms_are_compared(result):
    algorithms = {row["model"] for row in result.metadata["comparison"]}

    assert algorithms >= {
        "linear_regression", "decision_tree", "random_forest",
        "gradient_boosting", "hist_gradient_boosting",
    }


def test_winner_is_within_one_percent_of_the_best_cross_validation_mae(result):
    best = min(row["mae"] for row in result.metadata["comparison"])
    chosen = choose_winner(result.metadata["comparison"])

    assert (result.metadata["model_name"], result.metadata["target"]) == (
        chosen["model"], chosen["target"])
    assert chosen["mae"] <= best * 1.01


def test_a_negligible_difference_goes_to_the_simpler_model():
    rows = [
        {"model": "random_forest", "target": "price", "mae": 100.0},
        {"model": "hist_gradient_boosting", "target": "log_price", "mae": 100.9},
        {"model": "decision_tree", "target": "price", "mae": 130.0},
    ]

    assert choose_winner(rows)["model"] == "hist_gradient_boosting"


def test_a_clear_difference_goes_to_the_more_accurate_model():
    rows = [
        {"model": "random_forest", "target": "price", "mae": 100.0},
        {"model": "hist_gradient_boosting", "target": "price", "mae": 103.0},
    ]

    assert choose_winner(rows)["model"] == "random_forest"


def test_relisted_homes_never_straddle_the_split():
    """Same place, type, size and price is treated as one home, whatever the rooms say."""
    data = fake_listings()
    twins = data.copy()
    twins["bedrooms"] = twins["bedrooms"] + 1
    both = pd.concat([data, twins], ignore_index=True)

    X_train, X_test, y_train, y_test = split_data(both)

    key = ["city", "location", "property_type", "area_marla", "price"]
    train_keys = set(map(tuple, X_train.assign(price=y_train)[key].to_numpy()))
    test_keys = set(map(tuple, X_test.assign(price=y_test)[key].to_numpy()))
    assert not train_keys & test_keys


def test_price_per_marla_target_scales_with_the_plot():
    data = fake_listings()
    data["price"] = data["area_marla"] * 2_000_000.0
    estimator, _ = build_estimator("linear_regression", "log_price_per_marla")
    estimator.fit(data[FEATURE_COLUMNS], data["price"])

    predicted = estimator.predict(data[FEATURE_COLUMNS])

    assert predicted == pytest.approx(data["price"].to_numpy(), rel=1e-6)


def test_extra_trees_and_each_target_are_compared(result):
    compared = {(row["model"], row["target"]) for row in result.metadata["comparison"]}

    assert ("extra_trees", "log_price_per_marla") in compared
    assert ("random_forest", "price") in compared
    assert ("hist_gradient_boosting_monotonic", "log_price_per_marla") not in compared


def test_each_city_with_enough_test_rows_gets_its_own_range(result):
    ranges = result.metadata["evaluation"]["range"]

    assert ranges["low_factor"] < 1 < ranges["high_factor"]
    for city in ranges.get("by_city", {}).values():
        assert 0 < city["low_factor"] < city["high_factor"]


def test_metrics_cover_money_and_percentages():
    scores = regression_metrics(np.array([100.0, 200.0]), np.array([105.0, 250.0]))

    assert scores["mae"] == 27.5
    assert scores["median_ae"] == 27.5
    assert scores["median_percent_error"] == pytest.approx(15.0)
    assert scores["within_10_percent"] == 50.0
    assert scores["within_20_percent"] == 50.0


def test_metadata_describes_the_data_and_the_model(result):
    metadata = result.metadata

    assert metadata["features"] == FEATURE_COLUMNS
    assert metadata["data"]["rows"] == 400
    assert metadata["data"]["first_date"].startswith("2026")
    assert set(metadata["catalogue"]) == {"Lahore", "Karachi"}
    assert metadata["coverage"]["Lahore"]["House"] > 0
    assert set(metadata["evaluation"]) >= {
        "random_split", "chronological", "unseen_locality", "by_city", "by_type", "range"
    }


def test_same_data_gives_the_same_model(result):
    again = train(fake_listings(), search_iterations=1, folds=3, n_jobs=1)

    assert again.metadata["metrics"] == result.metadata["metrics"]


def test_saved_version_reloads_and_is_published_only_on_request(result, tmp_path):
    folder = save_version(result, tmp_path, "9.9.9")

    assert not (tmp_path / "house_price_model.joblib").exists()
    publish_version(folder, tmp_path)

    model = joblib.load(tmp_path / "house_price_model.joblib")
    metadata = json.loads((tmp_path / "model_metadata.json").read_text(encoding="utf-8"))
    features = {"city": "Lahore", "location": "C", "sublocation": None,
                "property_type": "House", "area_marla": 10, "bedrooms": 3, "bathrooms": 3}
    assert metadata["model_version"] == "9.9.9"
    assert predict_price(model, features) == pytest.approx(
        predict_price(result.model, features))


def test_the_usual_size_range_is_recorded_per_type(result):
    low, high = result.metadata["typical_area"]["House"]

    assert 3 <= low < high <= 20
