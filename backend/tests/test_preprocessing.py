"""Checks the pipeline mechanics with made-up rows.

These rows exist only inside this test. They are NOT a dataset and say nothing
about real house prices.
"""

import pandas as pd
from sklearn.linear_model import LinearRegression

from ml.models import build_pipeline
from ml.predict import predict_price, to_feature_frame


def test_pipeline_handles_missing_values_and_unknown_categories():
    base = {
        "city": "A",
        "location": "x",
        "property_type": "House",
        "area_marla": 5,
        "bedrooms": 3,
        "bathrooms": 2,
    }
    rows = [to_feature_frame({**base, "area_marla": area}) for area in (3, 5, 10, 20)]
    pipeline = build_pipeline(LinearRegression())
    pipeline.fit(pd.concat(rows, ignore_index=True), [3.0, 5.0, 10.0, 20.0])

    price = predict_price(pipeline, {**base, "city": "Unseen", "location": "Nowhere"})

    assert isinstance(price, float)
