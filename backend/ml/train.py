"""Compares the candidate models, evaluates the winner and saves a version.

Run from backend/:
    python -m ml.train            # trains and saves saved_models/versions/<version>/
    python -m ml.train --publish  # also makes it the model the API serves

Rules fixed before looking at any score:
  * a re-listed home stays on the same side of every split;
  * the winner is the candidate with the lowest cross-validation MAE (rupees),
    except that models within 1% of it count as tied and the simplest one wins;
  * the test rows are used only to report how good the winner is.
"""

import argparse
import hashlib
import json
import shutil
import sys
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.base import clone
from sklearn.dummy import DummyRegressor
from sklearn.inspection import permutation_importance
from sklearn.model_selection import (
    GroupKFold,
    LeaveOneGroupOut,
    ParameterGrid,
    RandomizedSearchCV,
    cross_val_predict,
    train_test_split,
)

from app.core.config import BACKEND_DIR
from ml.data_loader import DEFAULT_DATASET_PATH, load_dataset
from ml.evaluate import CV_SCORING, regression_metrics
from ml.features import FEATURE_COLUMNS, RANDOM_STATE, TARGET_COLUMN, TEST_SIZE
from ml.localities import build_catalogue
from ml.models import TARGETS, build_estimator, candidate_models
from ml.preprocessing import listing_groups, split_data

MODEL_VERSION = "3.0.0"
MODEL_FILE = "house_price_model.joblib"
METADATA_FILE = "model_metadata.json"
MODELS_DIR = BACKEND_DIR / "saved_models"

# Simplest, smallest and fastest first. Used only to break near ties.
SIMPLICITY_ORDER = [
    "linear_regression", "decision_tree", "hist_gradient_boosting_monotonic",
    "hist_gradient_boosting", "gradient_boosting", "random_forest", "extra_trees",
]
TIE_MARGIN = 0.01
MIN_CITY_RANGE_ROWS = 200  # out-of-fold rows needed for a city to get its own range


def choose_winner(comparison: list[dict[str, Any]]) -> dict[str, Any]:
    limit = min(row["mae"] for row in comparison) * (1 + TIE_MARGIN)
    tied = [row for row in comparison if row["mae"] <= limit]
    return min(tied, key=lambda row: (SIMPLICITY_ORDER.index(row["model"]), row["mae"]))


@dataclass
class TrainingResult:
    model: Any
    metadata: dict[str, Any]
    test_rows: pd.DataFrame  # inputs, price and prediction, for reports


def search_candidate(name, target, X, y, groups, search_iterations, folds, n_jobs):
    """Tune one candidate. Return it refitted on X, y, with its mean CV scores."""
    estimator, space = build_estimator(name, target)
    search = RandomizedSearchCV(
        estimator,
        space,
        n_iter=min(search_iterations, len(ParameterGrid(space))),
        cv=GroupKFold(n_splits=folds, shuffle=True, random_state=RANDOM_STATE),
        scoring=CV_SCORING,
        refit="mae",
        random_state=RANDOM_STATE,
        n_jobs=n_jobs,
        error_score="raise",
    )
    search.fit(X, y, groups=groups)

    row: dict[str, Any] = {"model": name, "target": target}
    for metric in CV_SCORING:
        score = float(search.cv_results_[f"mean_test_{metric}"][search.best_index_])
        row[metric] = score if metric == "r2" else -score
    row["fit_seconds"] = float(search.cv_results_["mean_fit_time"][search.best_index_])
    row["params"] = {key.split("__")[-1]: value for key, value in search.best_params_.items()}
    return search.best_estimator_, row


def _scores_by(frame: pd.DataFrame, column: str) -> dict[str, dict]:
    return {
        str(name): {"rows": int(len(part)), **regression_metrics(part["price"], part["predicted"])}
        for name, part in frame.groupby(column, observed=True)
        if len(part) >= 2
    }


def _refit_score(model, X_fit, y_fit, X_score, y_score) -> dict[str, float]:
    fitted = clone(model).fit(X_fit, y_fit)
    return {"rows": int(len(X_score)), **regression_metrics(y_score, fitted.predict(X_score))}


def evaluate_winner(model, data, X_train, y_train, groups, scored, folds) -> dict[str, Any]:
    """Harder checks than the main test score. None of them changes the choice."""
    X, y = data[FEATURE_COLUMNS], data[TARGET_COLUMN]

    random_parts = train_test_split(X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE)
    random_split = _refit_score(model, random_parts[0], random_parts[2],
                                random_parts[1], random_parts[3])

    order = np.argsort(data["observed_date"].to_numpy(), kind="stable")
    cut = int(len(order) * (1 - TEST_SIZE))
    early, late = order[:cut], order[cut:]
    chronological = _refit_score(model, X.iloc[early], y.iloc[early], X.iloc[late], y.iloc[late])
    chronological["train_until"] = str(data["observed_date"].iloc[early].max())

    places = data["city"] + "|" + data["location"]
    unseen = np.empty(len(data))
    for fit_rows, score_rows in GroupKFold(n_splits=folds).split(X, y, places):
        fitted = clone(model).fit(X.iloc[fit_rows], y.iloc[fit_rows])
        unseen[score_rows] = fitted.predict(X.iloc[score_rows])

    cities = data["city"]
    new_city = np.empty(len(data))
    for fit_rows, score_rows in LeaveOneGroupOut().split(X, y, cities):
        fitted = clone(model).fit(X.iloc[fit_rows], y.iloc[fit_rows])
        new_city[score_rows] = fitted.predict(X.iloc[score_rows])

    # The range comes from errors on training rows the model did not see, then
    # is checked on the test rows.
    out_of_fold = cross_val_predict(
        model, X_train, y_train, groups=groups,
        cv=GroupKFold(n_splits=folds, shuffle=True, random_state=RANDOM_STATE),
    )
    ratios = pd.Series(y_train.to_numpy() / out_of_fold, index=X_train.index)
    low, high = np.quantile(ratios, [0.1, 0.9])
    by_city = {}
    for city, part in ratios.groupby(X_train["city"]):
        if len(part) >= MIN_CITY_RANGE_ROWS:
            city_low, city_high = np.quantile(part, [0.1, 0.9])
            by_city[str(city)] = {"low_factor": float(city_low), "high_factor": float(city_high)}
    for city, factors in by_city.items():
        rows = scored[scored["city"] == city]
        if len(rows):
            inside_city = rows["price"].between(rows["predicted"] * factors["low_factor"],
                                                rows["predicted"] * factors["high_factor"])
            factors["test_coverage_percent"] = float(inside_city.mean() * 100)
    lows = scored["city"].map({c: f["low_factor"] for c, f in by_city.items()}).fillna(low)
    highs = scored["city"].map({c: f["high_factor"] for c, f in by_city.items()}).fillna(high)
    inside = scored["price"].between(scored["predicted"] * lows, scored["predicted"] * highs)

    bands = pd.cut(
        scored["price"], [0, 2e7, 5e7, 1e8, np.inf],
        labels=["under 2 crore", "2 to 5 crore", "5 to 10 crore", "over 10 crore"],
    )
    return {
        "random_split": random_split,
        "chronological": chronological,
        "unseen_locality": {"rows": int(len(data)), **regression_metrics(y, unseen)},
        "unseen_city": _scores_by(data.assign(predicted=new_city), "city"),
        "train": regression_metrics(y_train, model.predict(X_train)),
        "by_city": _scores_by(scored, "city"),
        "by_type": _scores_by(scored, "property_type"),
        "by_price": _scores_by(scored.assign(band=bands), "band"),
        "range": {"low_factor": float(low), "high_factor": float(high),
                  "test_coverage_percent": float(inside.mean() * 100), "by_city": by_city},
        "nonpositive_predictions": int((scored["predicted"] <= 0).sum()),
    }


def typical_area(rows: pd.DataFrame) -> dict[str, list[float]]:
    """Sizes that cover 98 in 100 training homes of each type."""
    return {
        str(kind): [float(part.quantile(0.01)), float(part.quantile(0.99))]
        for kind, part in rows.groupby("property_type")["area_marla"]
    }


def describe_data(data: pd.DataFrame) -> dict[str, Any]:
    prices = data[TARGET_COLUMN]
    return {
        "rows": int(len(data)),
        "first_date": str(data["observed_date"].min()),
        "last_date": str(data["observed_date"].max()),
        "sources": {k: int(v) for k, v in data["source"].value_counts().items()},
        "cities": {k: int(v) for k, v in data["city"].value_counts().items()},
        "property_types": {k: int(v) for k, v in data["property_type"].value_counts().items()},
        "localities": int(len(data[["city", "location"]].drop_duplicates())),
        "price": {"min": float(prices.min()), "median": float(prices.median()),
                  "mean": float(prices.mean()), "max": float(prices.max())},
        "median_price_by_city": {k: float(v) for k, v in data.groupby("city")[TARGET_COLUMN]
                                 .median().items()},
        "median_price_by_type": {k: float(v) for k, v in data.groupby("property_type")
                                 [TARGET_COLUMN].median().items()},
    }


def train(data: pd.DataFrame, search_iterations: int = 8, folds: int = 4,
          n_jobs: int = 2) -> TrainingResult:
    data = data.reset_index(drop=True)
    X_train, X_test, y_train, y_test = split_data(data)
    groups = listing_groups(data.loc[X_train.index])

    comparison: list[dict[str, Any]] = []
    fitted: dict[tuple[str, str], Any] = {}
    for name in candidate_models():
        for target in TARGETS:
            # A rising-with-area rule makes no sense for a price per marla.
            if name.endswith("monotonic") and target == "log_price_per_marla":
                continue
            model, row = search_candidate(
                name, target, X_train, y_train, groups, search_iterations, folds, n_jobs
            )
            comparison.append(row)
            fitted[name, target] = model
            print(
                f"{name:<33} {target:<20} CV MAE {row['mae']:>13,.0f} RMSE {row['rmse']:>13,.0f} "
                f"R2 {row['r2']:.3f} median {row['median_percent_error']:.2f}% {row['params']}",
                flush=True,
            )
    best_row = choose_winner(comparison)
    best_model = fitted[best_row["model"], best_row["target"]]

    scored = data.loc[X_test.index].assign(predicted=best_model.predict(X_test))
    baseline = DummyRegressor(strategy="median").fit(X_train, y_train).predict(X_test)
    importance = permutation_importance(
        best_model, X_test, y_test, scoring="neg_mean_absolute_error",
        n_repeats=3, random_state=RANDOM_STATE,
    )
    training_rows = data.loc[X_train.index]
    coverage: dict[str, dict[str, int]] = {}
    for (city, kind), count in training_rows.groupby(["city", "property_type"]).size().items():
        coverage.setdefault(city, {})[kind] = int(count)

    metadata = {
        "model_version": MODEL_VERSION,
        "model_name": best_row["model"],
        "target": best_row["target"],
        "params": best_row["params"],
        "selection_rule": "lowest cross-validation MAE; within 1% the simpler model wins",
        "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "sklearn_version": sklearn.__version__,
        "features": FEATURE_COLUMNS,
        "train_rows": len(X_train),
        "test_rows": len(X_test),
        "cv_folds": folds,
        "metrics": regression_metrics(y_test, scored["predicted"]),
        "baseline_metrics": regression_metrics(y_test, baseline),
        "comparison": comparison,
        "feature_importance": {
            name: float(value)
            for name, value in zip(FEATURE_COLUMNS, importance.importances_mean)
        },
        "evaluation": evaluate_winner(best_model, data, X_train, y_train, groups, scored, folds),
        "data": describe_data(data),
        "catalogue": build_catalogue(training_rows),
        "coverage": coverage,
        "typical_area": typical_area(training_rows),
        "area_limits": {
            kind: [float(part.min()), float(part.max())]
            for kind, part in training_rows.groupby("property_type")["area_marla"]
        },
    }
    return TrainingResult(best_model, metadata, scored)


def save_version(result: TrainingResult, models_dir: Path, version: str) -> Path:
    """Write one version into its own folder. The served model is not touched."""
    folder = models_dir / "versions" / version
    folder.mkdir(parents=True, exist_ok=True)
    result.metadata["model_version"] = version
    joblib.dump(result.model, folder / MODEL_FILE, compress=3)
    (folder / METADATA_FILE).write_text(
        json.dumps(result.metadata, indent=2), encoding="utf-8"
    )
    return folder


def publish_version(folder: Path, models_dir: Path) -> None:
    """Check that a saved version loads, then make it the served model."""
    joblib.load(folder / MODEL_FILE)
    for name in (MODEL_FILE, METADATA_FILE):
        shutil.copy2(folder / name, models_dir / name)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--publish", action="store_true", help="serve this model in the API")
    parser.add_argument("--version", default=MODEL_VERSION)
    options = parser.parse_args()

    try:
        data = load_dataset()
    except (FileNotFoundError, ValueError) as error:
        print(f"Cannot train: {error}")
        return 1

    result = train(data)
    result.metadata["data"]["sha256"] = hashlib.sha256(
        DEFAULT_DATASET_PATH.read_bytes()
    ).hexdigest()
    folder = save_version(result, MODELS_DIR, options.version)
    result.test_rows.to_csv(folder / "test_predictions.csv", index=False)

    metadata = result.metadata
    print(f"\nBest: {metadata['model_name']} (target: {metadata['target']})")
    print(f"Test scores: {metadata['metrics']}")
    print(f"Saved {folder} ({(folder / MODEL_FILE).stat().st_size / 1e6:.1f} MB)")

    if options.publish:
        if metadata["metrics"]["mae"] >= metadata["baseline_metrics"]["mae"]:
            print("Not published: no better than guessing the median price.")
            return 1
        publish_version(folder, MODELS_DIR)
        print(f"Published version {options.version}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
