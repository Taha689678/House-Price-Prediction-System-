"""Checks the pipeline mechanics with made-up rows.

These rows exist only inside this test. They are NOT a dataset and say nothing
about real house prices.
"""

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

from ml.models import build_pipeline
from ml.predict import predict_price, to_feature_frame

BASE = {"city": "A", "location": "x", "sublocation": None, "property_type": "House",
        "area_marla": 5, "bedrooms": 3, "bathrooms": None}


def test_pipeline_handles_missing_values_and_unknown_categories():
    frame = pd.concat(
        [to_feature_frame({**BASE, "area_marla": area}) for area in (3, 5, 10, 20) * 3],
        ignore_index=True,
    )
    for kind in ("linear", "tree"):
        pipeline = build_pipeline(LinearRegression(), kind)
        pipeline.fit(frame, np.array([3.0, 5.0, 10.0, 20.0] * 3))

        price = predict_price(pipeline, {**BASE, "city": "Unseen", "location": "Nowhere"})

        assert np.isfinite(price)
