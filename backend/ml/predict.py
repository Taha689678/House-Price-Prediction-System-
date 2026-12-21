"""Turns one set of property features into a price using a fitted pipeline."""

from collections.abc import Mapping
from typing import Any

import numpy as np
import pandas as pd

from ml.features import FEATURE_COLUMNS, NUMERIC_FEATURES


def to_feature_frame(features: Mapping[str, Any]) -> pd.DataFrame:
    """Build a one-row frame with the same columns and types used in training."""
    row = {column: features.get(column) for column in FEATURE_COLUMNS}
    frame = pd.DataFrame([row])
    frame[NUMERIC_FEATURES] = frame[NUMERIC_FEATURES].astype(float)
    return frame.fillna(np.nan)


def predict_price(pipeline: Any, features: Mapping[str, Any]) -> float:
    return float(pipeline.predict(to_feature_frame(features))[0])
