"""Splitting and preprocessing.

The transformers are returned unfitted and live inside a Pipeline with the
model, so imputers, scalers and encoders learn from training rows only.
"""

import numpy as np
import pandas as pd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import GroupShuffleSplit, KFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder, StandardScaler, TargetEncoder

from ml.features import FEATURE_COLUMNS, RANDOM_STATE, TARGET_COLUMN, TEST_SIZE

PLACE_COLUMNS = ["city", "place", "subplace", "property_type", "city_type"]


def add_place_keys(X: pd.DataFrame) -> pd.DataFrame:
    """Join names so that 'DHA Defence' in Lahore and in Karachi stay separate."""
    city = X["city"].astype(str)
    place = city + "|" + X["location"].astype(str)
    return X.assign(
        place=place,
        subplace=place + "|" + X["sublocation"].fillna("").astype(str),
        city_type=city + "|" + X["property_type"].astype(str),
    )


def property_groups(X: pd.DataFrame) -> pd.Series:
    """One label per distinct set of inputs, so repeats stay on one side of a split."""
    values = X[FEATURE_COLUMNS].astype(object).fillna("").astype(str)
    return values.agg("|".join, axis=1)


def listing_groups(data: pd.DataFrame) -> np.ndarray:
    """One label per home, so a re-listed home stays on one side of a split.

    Rows are linked when their inputs are identical, or when place, type, size
    and price all match (the same advert posted again with other room counts).
    """
    same_inputs = property_groups(data)
    keys = data[["city", "location", "property_type", "area_marla", TARGET_COLUMN]]
    same_advert = keys.astype(str).agg("|".join, axis=1)
    first = pd.factorize(same_inputs)[0]
    second = pd.factorize(same_advert)[0] + first.max() + 1
    nodes = second.max() + 1
    links = coo_matrix((np.ones(len(data)), (first, second)), shape=(nodes, nodes))
    return connected_components(links, directed=False)[1][first]


def split_data(data: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series]:
    """Return X_train, X_test, y_train, y_test."""
    splitter = GroupShuffleSplit(n_splits=1, test_size=TEST_SIZE, random_state=RANDOM_STATE)
    train_rows, test_rows = next(splitter.split(data, groups=listing_groups(data)))
    X, y = data[FEATURE_COLUMNS], data[TARGET_COLUMN]
    return X.iloc[train_rows], X.iloc[test_rows], y.iloc[train_rows], y.iloc[test_rows]


def build_preprocessor(kind: str) -> Pipeline:
    """'linear' one-hot encodes places; 'tree' replaces them with learned price levels."""
    rooms = SimpleImputer(strategy="median", add_indicator=True, keep_empty_features=True)
    log_area = Pipeline(
        [("log", FunctionTransformer(np.log, feature_names_out="one-to-one")),
         ("scale", StandardScaler())]
    )
    if kind == "linear":
        columns = [
            ("area", log_area, ["area_marla"]),
            ("rooms", Pipeline([("impute", rooms), ("scale", StandardScaler())]),
             ["bedrooms", "bathrooms"]),
            ("places", OneHotEncoder(handle_unknown="infrequent_if_exist", min_frequency=10),
             PLACE_COLUMNS),
        ]
    else:
        columns = [
            ("area", "passthrough", ["area_marla"]),
            ("rooms", rooms, ["bedrooms", "bathrooms"]),
            # Cross-fits during training, so a row never sees its own price.
            ("places", TargetEncoder(target_type="continuous",
                           cv=KFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)),
             PLACE_COLUMNS),
        ]
    transformer = ColumnTransformer(columns)
    if kind == "tree":
        # Named columns, so a model can be told which one is the area.
        transformer.set_output(transform="pandas")
    return Pipeline(
        [("keys", FunctionTransformer(add_place_keys)), ("columns", transformer)]
    )
