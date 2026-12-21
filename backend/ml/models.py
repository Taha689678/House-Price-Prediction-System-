"""Candidate algorithms and the hyperparameters to search for each."""

import numpy as np
from sklearn.base import RegressorMixin
from sklearn.compose import TransformedTargetRegressor
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeRegressor

from ml.features import RANDOM_STATE
from ml.preprocessing import build_preprocessor


def candidate_models() -> dict[str, RegressorMixin]:
    return {
        "linear_regression": LinearRegression(),
        "decision_tree": DecisionTreeRegressor(random_state=RANDOM_STATE),
        "random_forest": RandomForestRegressor(random_state=RANDOM_STATE),
        "gradient_boosting": GradientBoostingRegressor(random_state=RANDOM_STATE),
    }


# Used with RandomizedSearchCV. The "model__" prefix targets the pipeline step.
# Linear Regression has no settings worth searching. Leaves of at least 2 rows
# keep the forest small enough to save and load quickly.
SEARCH_SPACES: dict[str, dict[str, list]] = {
    "decision_tree": {
        "model__max_depth": [10, 20, 30, None],
        "model__min_samples_leaf": [2, 5, 10, 20],
    },
    "random_forest": {
        "model__n_estimators": [100, 150],
        "model__max_depth": [20, 30, None],
        "model__min_samples_leaf": [2, 5],
        "model__max_features": [0.1, 0.3, "sqrt"],
    },
    "gradient_boosting": {
        "model__n_estimators": [200, 400],
        "model__learning_rate": [0.05, 0.1, 0.2],
        "model__max_depth": [3, 5, 7],
    },
}


def build_pipeline(model: RegressorMixin) -> Pipeline:
    return Pipeline([("preprocess", build_preprocessor()), ("model", model)])


def build_estimator(
    name: str, log_target: bool
) -> tuple[Pipeline | TransformedTargetRegressor, dict[str, list]]:
    """Return one candidate and its search space.

    With log_target the model learns log(price) and predictions are turned back
    into rupees, so every candidate is still scored in rupees.
    """
    pipeline = build_pipeline(candidate_models()[name])
    space = SEARCH_SPACES.get(name, {})
    if not log_target:
        return pipeline, space
    wrapped = TransformedTargetRegressor(regressor=pipeline, func=np.log, inverse_func=np.exp)
    return wrapped, {f"regressor__{key}": values for key, values in space.items()}
