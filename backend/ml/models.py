"""Candidate algorithms and the hyperparameters to search for each."""

import numpy as np
from sklearn.base import RegressorMixin
from sklearn.compose import TransformedTargetRegressor
from sklearn.ensemble import (
    GradientBoostingRegressor,
    HistGradientBoostingRegressor,
    RandomForestRegressor,
)
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeRegressor

from ml.features import RANDOM_STATE
from ml.preprocessing import build_preprocessor


def candidate_models() -> dict[str, RegressorMixin]:
    hist = {"random_state": RANDOM_STATE, "early_stopping": False}
    return {
        "linear_regression": LinearRegression(),
        "decision_tree": DecisionTreeRegressor(random_state=RANDOM_STATE),
        "random_forest": RandomForestRegressor(random_state=RANDOM_STATE),
        "gradient_boosting": GradientBoostingRegressor(random_state=RANDOM_STATE),
        "hist_gradient_boosting": HistGradientBoostingRegressor(**hist),
        # A bigger plot never lowers the estimate.
        "hist_gradient_boosting_monotonic": HistGradientBoostingRegressor(
            monotonic_cst={"area__area_marla": 1}, **hist
        ),
    }


_HIST_SPACE = {
    "model__max_iter": [300, 600, 900],
    "model__learning_rate": [0.03, 0.06, 0.1],
    "model__max_leaf_nodes": [31, 63, 127],
    "model__min_samples_leaf": [5, 10, 20],
    "model__l2_regularization": [0.0, 1.0],
}

# Used with RandomizedSearchCV. The "model__" prefix targets the pipeline step.
SEARCH_SPACES: dict[str, dict[str, list]] = {
    "decision_tree": {
        "model__max_depth": [10, 20, None],
        "model__min_samples_leaf": [2, 5, 10, 20],
    },
    "random_forest": {
        "model__n_estimators": [150, 250],
        "model__max_depth": [20, None],
        "model__min_samples_leaf": [2, 4, 8],
        "model__max_features": [0.4, 0.7],
    },
    "gradient_boosting": {
        "model__n_estimators": [300, 500],
        "model__learning_rate": [0.03, 0.06, 0.1],
        "model__max_depth": [4, 6],
        "model__min_samples_leaf": [5, 20],
    },
    "hist_gradient_boosting": _HIST_SPACE,
    "hist_gradient_boosting_monotonic": _HIST_SPACE,
}


def build_pipeline(model: RegressorMixin, kind: str) -> Pipeline:
    return Pipeline([("preprocess", build_preprocessor(kind)), ("model", model)])


def build_estimator(
    name: str, log_target: bool
) -> tuple[Pipeline | TransformedTargetRegressor, dict[str, list]]:
    """Return one candidate and its search space.

    With log_target the model learns log(price) and predictions are turned back
    into rupees, so every candidate is still scored in rupees.
    """
    kind = "linear" if name == "linear_regression" else "tree"
    pipeline = build_pipeline(candidate_models()[name], kind)
    space = SEARCH_SPACES.get(name, {})
    if not log_target:
        return pipeline, space
    wrapped = TransformedTargetRegressor(regressor=pipeline, func=np.log, inverse_func=np.exp)
    return wrapped, {f"regressor__{key}": values for key, values in space.items()}
