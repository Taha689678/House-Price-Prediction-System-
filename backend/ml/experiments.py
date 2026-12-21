"""Old against new data, and tests on separately collected listings.

Run from backend/ after ml.train:  python -m ml.experiments [--version 2.0.0]

Every comparison is scored on the same 2026 test rows. Nothing here changes
which model was chosen. Results are added to the version's metadata.
"""

import argparse
import json
import sys

import joblib
import numpy as np
import pandas as pd
from sklearn.base import clone

from ml.clean import OUTPUT_PATH as HISTORICAL_PATH
from ml.data_loader import load_dataset
from ml.evaluate import regression_metrics
from ml.features import FEATURE_COLUMNS, TARGET_COLUMN
from ml.localities import LocalityError, resolve_locality
from ml.preprocessing import property_groups, split_data
from ml.sources import (
    EXTERNAL_DIR,
    NOV_PATH,
    clean_listings,
    standardise_nov_snapshot,
)
from ml.train import METADATA_FILE, MODEL_FILE, MODEL_VERSION, MODELS_DIR

OLD_MODEL = MODELS_DIR / "backup_v1" / MODEL_FILE
ISLAMABAD_PATH = EXTERNAL_DIR / "nafee29_islamabad" / "zameen_islamabad_houses.csv"


def _score(y_true, predicted) -> dict[str, float]:
    return {"rows": int(len(y_true)), **regression_metrics(y_true, predicted)}


def old_model_on_new_data(test: pd.DataFrame) -> dict[str, float]:
    """The 2019 model, asked about the 2026 test rows."""
    old = joblib.load(OLD_MODEL)
    rows = test[["city", "location", "property_type", "area_marla", "bedrooms", "bathrooms"]].copy()
    # The 2019 data used the longer name for this Karachi locality.
    rows.loc[(rows["city"] == "Karachi") & (rows["location"] == "Gulshan-e-Iqbal"),
             "location"] = "Gulshan-e-Iqbal Town"
    return _score(test[TARGET_COLUMN], old.predict(rows))


def with_year_feature(model):
    """A copy of the model that also reads a 'year' column."""
    copy = clone(model)
    pipeline = getattr(copy, "regressor", copy)
    columns = pipeline.named_steps["preprocess"].named_steps["columns"]
    columns.transformers = [*columns.transformers, ("year", "passthrough", ["year"])]
    return copy


def combined_with_history(model, X_train, y_train, X_test, y_test, train_dates, test_dates) -> dict:
    """Add the 2018-2019 rows to training, telling the model which year each row is."""
    history = pd.read_csv(HISTORICAL_PATH)
    history["sublocation"] = None
    X = pd.concat([X_train, history[FEATURE_COLUMNS]], ignore_index=True)
    y = pd.concat([y_train, history[TARGET_COLUMN]], ignore_index=True)
    plain = clone(model).fit(X, y)
    years = pd.concat([train_dates, history["date_added"]], ignore_index=True).str[:4].astype(int)
    dated = with_year_feature(model).fit(X.assign(year=years), y)
    test_years = test_dates.str[:4].astype(int)
    return {
        "history_rows_added": int(len(history)),
        "without_year": _score(y_test, plain.predict(X_test)),
        "with_year": _score(y_test, dated.predict(X_test.assign(year=test_years))),
    }


def external_rows() -> dict[str, pd.DataFrame]:
    """Listings gathered by other people, never used for training."""
    samples = {}
    november = standardise_nov_snapshot(pd.read_csv(NOV_PATH))
    samples["Lahore houses, November 2026"] = november[november["city"] == "Lahore"]
    raw = pd.read_csv(ISLAMABAD_PATH)
    samples["Islamabad houses, December 2026"] = pd.DataFrame(
        {
            "city": raw["city"], "location": raw["location"],
            "sublocation": raw["sub_location"], "property_type": raw["property_type"],
            "area_marla": raw["area_marla"], "bedrooms": raw["bedrooms"],
            "bathrooms": raw["bathrooms"], "price": raw["price"],
            "observed_date": raw["created_at"].astype(str).str[:10], "source": "nafee29",
        }
    )
    return {name: clean_listings(frame)[0] for name, frame in samples.items()}


def score_external(model, metadata: dict, data: pd.DataFrame, rows: pd.DataFrame) -> dict:
    """Score only what the application would accept, and say how much that was."""
    accepted, places = [], []
    for index, row in rows.iterrows():
        try:
            location, _ = resolve_locality(metadata["catalogue"], row["city"], row["location"])
        except LocalityError:
            continue
        try:
            _, sublocation = resolve_locality(
                metadata["catalogue"], row["city"], location, row["sublocation"]
            )
        except LocalityError:
            sublocation = None
        accepted.append(index)
        places.append((location, sublocation))
    kept = rows.loc[accepted].copy()
    kept["location"] = [place[0] for place in places]
    kept["sublocation"] = pd.Series([place[1] for place in places], index=kept.index, dtype=object)

    predicted = model.predict(kept[FEATURE_COLUMNS])
    seen = property_groups(kept).isin(set(property_groups(data))).to_numpy()
    result = {
        "listings": int(len(rows)),
        "accepted": int(len(kept)),
        "all": _score(kept[TARGET_COLUMN], predicted),
    }
    if (~seen).sum() >= 30:
        result["not_in_main_data"] = _score(kept[TARGET_COLUMN][~seen], predicted[~seen])
    return result


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--version", default=MODEL_VERSION)
    folder = MODELS_DIR / "versions" / parser.parse_args().version

    model = joblib.load(folder / MODEL_FILE)
    metadata = json.loads((folder / METADATA_FILE).read_text(encoding="utf-8"))
    data = load_dataset().reset_index(drop=True)
    X_train, X_test, y_train, y_test = split_data(data)
    test = data.loc[X_test.index]

    experiments = {
        "old_2019_model_on_2026_test": old_model_on_new_data(test),
        "new_2026_model_on_2026_test": _score(y_test, model.predict(X_test)),
        "combined_2019_and_2026": combined_with_history(
            model, X_train, y_train, X_test, y_test,
            data.loc[X_train.index, "observed_date"], test["observed_date"],
        ),
        "external": {
            name: score_external(model, metadata, data, rows)
            for name, rows in external_rows().items()
        },
    }
    metadata["experiments"] = experiments
    (folder / METADATA_FILE).write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    print(json.dumps(experiments, indent=2, default=lambda v: float(np.round(v, 3))))
    return 0


if __name__ == "__main__":
    sys.exit(main())
