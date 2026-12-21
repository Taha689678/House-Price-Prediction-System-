"""Regression metrics and the matching cross-validation scorers."""

import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# Scikit-learn scorers are "higher is better", so errors come back negated.
CV_SCORING = {
    "mae": "neg_mean_absolute_error",
    "mse": "neg_mean_squared_error",
    "rmse": "neg_root_mean_squared_error",
    "r2": "r2",
}


def regression_metrics(y_true, y_pred) -> dict[str, float]:
    mse = mean_squared_error(y_true, y_pred)
    return {
        "mae": float(mean_absolute_error(y_true, y_pred)),
        "mse": float(mse),
        "rmse": float(np.sqrt(mse)),
        "r2": float(r2_score(y_true, y_pred)),
    }


def typical_percent_error(y_true, y_pred) -> float:
    """Median of |error| / price: half of the estimates are closer than this."""
    y_true = np.asarray(y_true, dtype=float)
    return float(np.median(np.abs(y_true - y_pred) / y_true) * 100)
