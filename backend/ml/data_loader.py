"""Loading and basic checking of the raw CSV dataset."""

from pathlib import Path

import pandas as pd

from ml.clean import OUTPUT_PATH
from ml.features import REQUIRED_COLUMNS, TARGET_COLUMN

DEFAULT_DATASET_PATH = OUTPUT_PATH


def load_dataset(path: Path = DEFAULT_DATASET_PATH) -> pd.DataFrame:
    if not path.is_file():
        raise FileNotFoundError(
            f"Dataset not found at {path}. Run: python -m ml.clean (see docs/dataset.md)."
        )
    data = pd.read_csv(path)
    missing = [column for column in REQUIRED_COLUMNS if column not in data.columns]
    if missing:
        raise ValueError(f"Dataset is missing required columns: {missing}")
    # A row without a price cannot be used to train or to evaluate.
    return data.dropna(subset=[TARGET_COLUMN])


def missing_value_report(data: pd.DataFrame) -> pd.DataFrame:
    """Count and percentage of missing values for every column that has any."""
    counts = data.isna().sum()
    report = pd.DataFrame({"missing": counts, "percent": (counts / len(data) * 100).round(2)})
    return report[report["missing"] > 0].sort_values("missing", ascending=False)
