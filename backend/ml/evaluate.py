"""Regression metrics and the matching cross-validation scorers."""

import numpy as np
from sklearn.metrics import make_scorer, mean_absolute_error, mean_squared_error, r2_score


def _median_percent_error(y_true, y_pred) -> float:
    y_true = np.asarray(y_true, dtype=float)
    return float(np.median(np.abs(y_true - y_pred) / y_true) * 100)


# Scikit-learn scorers are "higher is better", so errors come back negated.
CV_SCORING = {
    "mae": "neg_mean_absolute_error",
    "rmse": "neg_root_mean_squared_error",
    "r2": "r2",
    "median_percent_error": make_scorer(_median_percent_error, greater_is_better=False),
}


def regression_metrics(y_true, y_pred) -> dict[str, float]:
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    errors = np.abs(y_true - y_pred)
    relative = errors / y_true
    mse = mean_squared_error(y_true, y_pred)
    return {
        "mae": float(mean_absolute_error(y_true, y_pred)),
        "mse": float(mse),
        "rmse": float(np.sqrt(mse)),
        "r2": float(r2_score(y_true, y_pred)),
        "median_ae": float(np.median(errors)),
        "median_percent_error": float(np.median(relative) * 100),
        "within_10_percent": float(np.mean(relative <= 0.10) * 100),
        "within_20_percent": float(np.mean(relative <= 0.20) * 100),
    }
