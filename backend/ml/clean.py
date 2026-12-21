"""Builds the sale-only training file. Run from backend/: python -m ml.clean

Every rule uses a fixed, common-sense limit. Nothing is learned from the data
here, so this step cannot leak information from the future test set. Imputing,
encoding and grouping rare locations belong in the training pipeline.
"""

import sys
from collections.abc import Iterable
from pathlib import Path

import numpy as np
import pandas as pd

DATASET_DIR = Path(__file__).resolve().parents[2] / "dataset"
INPUT_PATH = DATASET_DIR / "raw" / "For_EDA_dataset.csv"
OUTPUT_PATH = DATASET_DIR / "processed" / "house_sales_clean.csv"

PRICE_RANGE = (500_000, 500_000_000)  # PKR
AREA_RANGE = (1, 400)  # marla; 400 marla = 20 kanal
MAX_ROOMS = 12

# Row numbers in For_EDA_dataset.csv whose raw area text ("4,450 Kanal") was
# converted wrongly. See docs/archive/dataset_inspection_report.md, section 5.
KNOWN_BAD_AREA_ROWS = (97553, 126146, 145363, 146371, 146669, 161371, 163004)

LOCATION_SPELLINGS = {
    "Gulshan-E-Iqbal": "Gulshan-e-Iqbal",
    "Gawal Mandi": "Gawalmandi",
    "Qasim Abad": "Qasimabad",
    "Shah Dara": "Shahdara",
    "Ahmad Abad": "Ahmadabad",
    "circular Road": "Circular Road",
    "circular road": "Circular Road",
}

RENAMED_COLUMNS = {"Area_in_Marla": "area_marla", "baths": "bathrooms"}
OUTPUT_COLUMNS = [
    "city", "location", "property_type", "area_marla",
    "bedrooms", "bathrooms", "price", "date_added",
]
# date_added is kept for checking and time-based tests; it does not make a
# repeated advertisement a different house.
IDENTITY_COLUMNS = [column for column in OUTPUT_COLUMNS if column != "date_added"]


def clean_sales(
    data: pd.DataFrame, bad_rows: Iterable[int] = ()
) -> tuple[pd.DataFrame, dict[str, int]]:
    """Return the cleaned rows and how many rows each rule removed."""
    removed: dict[str, int] = {}

    def keep(frame: pd.DataFrame, mask: pd.Series, reason: str) -> pd.DataFrame:
        removed[reason] = int((~mask).sum())
        return frame[mask]

    result = data.rename(columns=RENAMED_COLUMNS)
    result = keep(result, result["purpose"] == "For Sale", "not for sale")
    result = keep(result, ~result.index.isin(list(bad_rows)), "wrongly converted area")
    result = keep(result, result["price"].between(*PRICE_RANGE), "implausible price")
    result = keep(result, result["area_marla"].between(*AREA_RANGE), "implausible area")
    result = keep(
        result,
        (result["bedrooms"] <= MAX_ROOMS) & (result["bathrooms"] <= MAX_ROOMS),
        "implausible room count",
    )

    result = result.copy()
    result["location"] = result["location"].str.strip().replace(LOCATION_SPELLINGS)
    # Zero means "not entered" in this data.
    result[["bedrooms", "bathrooms"]] = result[["bedrooms", "bathrooms"]].replace(0, np.nan)

    result = result.sort_values("date_added", ascending=False, kind="stable")
    result = keep(result, ~result.duplicated(IDENTITY_COLUMNS), "repeated listing")

    return result[OUTPUT_COLUMNS].sort_index().reset_index(drop=True), removed


def main() -> int:
    if not INPUT_PATH.is_file():
        print(f"Input not found: {INPUT_PATH}")
        return 1

    data = pd.read_csv(INPUT_PATH, index_col=0)
    result, removed = clean_sales(data, bad_rows=KNOWN_BAD_AREA_ROWS)
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    result.to_csv(OUTPUT_PATH, index=False)

    print(f"Input rows: {len(data)}")
    for reason, count in removed.items():
        print(f"  removed, {reason}: {count}")
    print(f"Output rows: {len(result)} -> {OUTPUT_PATH}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
