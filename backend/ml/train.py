"""Compares the candidate models and saves the best one.

Run from backend/: python -m ml.train

Every choice (algorithm, settings, log price or not) is made by cross-validation
on the training rows. The test rows are scored once, for the chosen model only.
"""

import json
import sys
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import pandas as pd
import sklearn
from sklearn.dummy import DummyRegressor
from sklearn.model_selection import KFold, ParameterGrid, RandomizedSearchCV

from app.core.config import get_settings
from ml.data_loader import load_dataset
from ml.evaluate import CV_SCORING, regression_metrics, typical_percent_error
from ml.features import FEATURE_COLUMNS, RANDOM_STATE
from ml.models import build_estimator, candidate_models
from ml.preprocessing import split_data


@dataclass
class TrainingResult:
    model: Any
    metadata: dict[str, Any]


def search_candidate(
    name: str, log_target: bool, X: pd.DataFrame, y: pd.Series, n_iter: int, folds: int, n_jobs: int
) -> tuple[Any, dict[str, Any]]:
    """Tune one candidate. Return it refitted on X, y, with its mean CV scores."""
    estimator, space = build_estimator(name, log_target)
    search = RandomizedSearchCV(
        estimator,
        space,
        n_iter=min(n_iter, len(ParameterGrid(space))),
        cv=KFold(n_splits=folds, shuffle=True, random_state=RANDOM_STATE),
        scoring=CV_SCORING,
        refit="rmse",
        random_state=RANDOM_STATE,
        n_jobs=n_jobs,
        error_score="raise",
    )
    search.fit(X, y)

    row: dict[str, Any] = {"model": name, "log_target": log_target}
    for metric in CV_SCORING:
        score = float(search.cv_results_[f"mean_test_{metric}"][search.best_index_])
        row[metric] = score if metric == "r2" else -score
    row["params"] = {key.split("__")[-1]: value for key, value in search.best_params_.items()}
    return search.best_estimator_, row


def train(data: pd.DataFrame, n_iter: int = 6, folds: int = 3, n_jobs: int = 2) -> TrainingResult:
    X_train, X_test, y_train, y_test = split_data(data)

    comparison: list[dict[str, Any]] = []
    best_model, best_row = None, None
    for name in candidate_models():
        for log_target in (False, True):
            model, row = search_candidate(name, log_target, X_train, y_train, n_iter, folds, n_jobs)
            comparison.append(row)
            print(
                f"{name:<18} log={log_target!s:<5} CV MAE {row['mae']:>13,.0f} "
                f"RMSE {row['rmse']:>13,.0f} R2 {row['r2']:.3f} {row['params']}",
                flush=True,
            )
            if best_row is None or row["rmse"] < best_row["rmse"]:
                best_model, best_row = model, row

    predictions = best_model.predict(X_test)
    baseline = DummyRegressor(strategy="median").fit(X_train, y_train).predict(X_test)
    metadata = {
        "model_name": best_row["model"],
        "log_target": best_row["log_target"],
        "params": best_row["params"],
        "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "features": FEATURE_COLUMNS,
        "train_rows": len(X_train),
        "test_rows": len(X_test),
        "cv_folds": folds,
        "metrics": regression_metrics(y_test, predictions),
        "typical_percent_error": typical_percent_error(y_test, predictions),
        "baseline_metrics": regression_metrics(y_test, baseline),
        "comparison": comparison,
        "sklearn_version": sklearn.__version__,
    }
    return TrainingResult(best_model, metadata)


def save_artifacts(result: TrainingResult, model_path: Path, metadata_path: Path) -> None:
    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(result.model, model_path, compress=3)
    metadata_path.write_text(json.dumps(result.metadata, indent=2), encoding="utf-8")


def main() -> int:
    try:
        data = load_dataset()
    except (FileNotFoundError, ValueError) as error:
        print(f"Cannot train: {error}")
        return 1

    result = train(data)
    settings = get_settings()
    model_path = settings.resolve(settings.model_path)
    save_artifacts(result, model_path, settings.resolve(settings.model_metadata_path))

    metadata = result.metadata
    print(f"\nBest: {metadata['model_name']} (log price: {metadata['log_target']})")
    print(f"Test scores: {metadata['metrics']}")
    print(f"Typical error: {metadata['typical_percent_error']:.1f}%")
    print(f"Saved {model_path} ({model_path.stat().st_size / 1e6:.0f} MB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
