"""Turns each 2026 data source into one common layout and cleans it.

Run from backend/: python -m ml.sources

The limits below are fixed in advance. Nothing is learned from the data, so
cleaning cannot leak information from the rows later kept for testing.
See docs/dataset_sources.md for where each file came from.
"""

import json
import re
import sqlite3
import sys
from pathlib import Path

import numpy as np
import pandas as pd

from ml.localities import match_key, tidy_name

DATASET_DIR = Path(__file__).resolve().parents[2] / "dataset"
EXTERNAL_DIR = DATASET_DIR / "external"
OCT_PATH = EXTERNAL_DIR / "ezio06_zameen_2026_10" / "zameen_public.db"
NOV_PATH = EXTERNAL_DIR / "mohsinali629_zameen_2026_11" / "property_dataset_lahore_karachi.csv"
OUTPUT_PATH = DATASET_DIR / "processed" / "listings_2026.csv"
QUALITY_PATH = DATASET_DIR / "reports" / "cleaning_2026.json"

COMMON_COLUMNS = [
    "city", "location", "sublocation", "property_type", "area_marla",
    "bedrooms", "bathrooms", "price", "observed_date", "source",
]

PRICE_LIMITS = (1_000_000, 2_000_000_000)  # PKR
AREA_LIMITS = (1, 400)  # marla of 225 sq ft
PRICE_PER_MARLA_LIMITS = (300_000, 30_000_000)  # PKR
MAX_ROOMS = 12

TYPE_NAMES = {
    "Houses": "House", "Flats": "Flat", "Farm Houses": "Farm House",
    "Penthouse": "Penthouse", "Upper Portions": "Upper Portion",
    "Lower Portions": "Lower Portion", "Rooms": "Room",
}
SQFT_PER_UNIT = {"marla": 225, "kanal": 4500, "sqyd": 9, "sqft": 1}


def marla_from_text(text) -> float | None:
    """'375 Sq. Yd.' -> 15.0, using the 225 square foot marla."""
    if not isinstance(text, str):
        return None
    found = re.match(r"\s*([\d,.]+)\s*(marla|kanal|sq\.?\s*yd|sq\.?\s*ft)", text, re.IGNORECASE)
    if not found:
        return None
    unit = re.sub(r"[^a-z]", "", found.group(2).lower())
    return round(float(found.group(1).replace(",", "")) * SQFT_PER_UNIT[unit] / 225, 2)


def split_place(city: str, text: str) -> tuple[str, str | None]:
    """'DHA Phase 6, DHA Defence' -> ('DHA Defence', 'DHA Phase 6')."""
    parts = [part for part in (tidy_name(p) for p in text.split(",")) if part]
    child, parent = parts[0], parts[-1]
    if len(parts) == 1 or parent == city:
        if child.startswith("DHA Phase"):
            return "DHA Defence", child
        return child, None
    if city == "Karachi" and parent.startswith("Bahria Town"):
        return "Bahria Town Karachi", child if parent == "Bahria Town Karachi" else parent
    if city == "Lahore" and parent.startswith("DHA ") and parent != "DHA Defence":
        return "DHA Defence", child
    return parent, child


def standardise_oct_snapshot(raw: pd.DataFrame) -> pd.DataFrame:
    """Snapshot of 21-22 October 2026 (Lahore, Islamabad, Rawalpindi, Faisalabad)."""
    result = pd.DataFrame(
        {
            "city": raw["city"],
            "location": raw["area_name"],
            "sublocation": raw["subarea_name"],
            "property_type": raw["type"].map(TYPE_NAMES),
            "area_marla": raw["area_marla"],
            "bedrooms": raw["rooms"],
            "bathrooms": raw["baths"],
            "price": raw["price"],
            "observed_date": pd.to_datetime(raw["updated_at"], unit="s").dt.strftime("%Y-%m-%d"),
            "source": "zameen_2026_10",
        }
    )
    return result[COMMON_COLUMNS]


def standardise_nov_snapshot(raw: pd.DataFrame) -> pd.DataFrame:
    """Houses for sale seen 21-27 November 2026 (Lahore and Karachi).

    The file's own size_marla column uses a 272.25 sq ft marla, so the area is
    recomputed from the original size text.
    """
    raw = raw[raw["purpose"] == "Buy"].reset_index(drop=True)
    places = [split_place(city, text) for city, text in zip(raw["city"], raw["location"])]
    result = pd.DataFrame(
        {
            "city": raw["city"],
            "location": [place[0] for place in places],
            "sublocation": [place[1] for place in places],
            "property_type": "House",
            "area_marla": raw["size"].map(marla_from_text),
            "bedrooms": raw["beds"],
            "bathrooms": raw["baths"],
            "price": raw["price_pkr"],
            "observed_date": raw["scraped_at"].str[:10],
            "source": "zameen_2026_11",
        }
    )
    return result[COMMON_COLUMNS]


def _one_spelling(frame: pd.DataFrame, column: str) -> pd.Series:
    """Within a city, write names that differ only in capitals or spacing one way."""
    keys = frame[column].map(match_key, na_action="ignore")
    named = frame.assign(_key=keys).dropna(subset=[column])
    preferred = named.groupby(["city", "_key"])[column].agg(lambda s: s.value_counts().index[0])
    lookup = preferred.to_dict()
    return pd.Series(
        [lookup.get((city, key), np.nan) for city, key in zip(frame["city"], keys)],
        index=frame.index,
        dtype=object,
    )


def clean_listings(data: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, int]]:
    """Return the cleaned rows and how many rows each rule removed."""
    removed: dict[str, int] = {}

    def keep(frame: pd.DataFrame, mask: pd.Series, reason: str) -> pd.DataFrame:
        removed[reason] = int((~mask).sum())
        return frame[mask]

    result = data.copy()
    for column in ("city", "location", "sublocation"):
        result[column] = result[column].map(tidy_name)

    result = keep(
        result,
        result[["city", "location", "property_type"]].notna().all(axis=1),
        "no city, locality or type",
    )
    result = keep(result, result["price"].between(*PRICE_LIMITS), "implausible price")
    result = keep(result, result["area_marla"].between(*AREA_LIMITS), "implausible area")
    result = keep(
        result,
        (result["price"] / result["area_marla"]).between(*PRICE_PER_MARLA_LIMITS),
        "price does not fit the area",
    )
    result = keep(
        result,
        ~((result["bedrooms"] > MAX_ROOMS) | (result["bathrooms"] > MAX_ROOMS)),
        "implausible room count",
    )

    result = result.copy()
    result[["bedrooms", "bathrooms"]] = result[["bedrooms", "bathrooms"]].replace(0, np.nan)
    result["location"] = _one_spelling(result, "location")
    result["sublocation"] = _one_spelling(result, "sublocation")
    result["area_marla"] = result["area_marla"].round(2)

    result = result.sort_values("observed_date", ascending=False, kind="stable")
    identity = [c for c in COMMON_COLUMNS if c not in ("observed_date", "source")]
    result = keep(result, ~result.duplicated(identity), "repeated listing")

    return result[COMMON_COLUMNS].sort_index().reset_index(drop=True), removed


def read_oct_snapshot(path: Path = OCT_PATH) -> pd.DataFrame:
    with sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True) as connection:
        raw = pd.read_sql("SELECT * FROM listings", connection)
    return standardise_oct_snapshot(raw)


def main() -> int:
    missing = [path for path in (OCT_PATH, NOV_PATH) if not path.is_file()]
    if missing:
        print(f"Source files not found: {missing}. See docs/dataset_sources.md.")
        return 1

    october = read_oct_snapshot()
    november = standardise_nov_snapshot(pd.read_csv(NOV_PATH))
    # November adds only Karachi. Its Lahore rows stay outside training so they
    # can test the model against a separately collected sample.
    karachi = november[november["city"] == "Karachi"]
    combined = pd.concat([october, karachi], ignore_index=True)
    result, removed = clean_listings(combined)

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    QUALITY_PATH.parent.mkdir(parents=True, exist_ok=True)
    result.to_csv(OUTPUT_PATH, index=False)
    report = {
        "input_rows": {"zameen_2026_10": len(october), "zameen_2026_11_karachi": len(karachi)},
        "removed": removed,
        "output_rows": len(result),
    }
    QUALITY_PATH.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
