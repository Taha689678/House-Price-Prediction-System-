"""Source loaders and cleaning rules, checked on small made-up rows."""

import pandas as pd
import pytest

from ml.sources import (
    COMMON_COLUMNS,
    clean_listings,
    marla_from_text,
    split_place,
    standardise_oct_snapshot,
)


def listing(**changes):
    row = {
        "city": "Lahore",
        "location": "DHA Defence",
        "sublocation": "DHA Phase 6",
        "property_type": "House",
        "area_marla": 10.0,
        "bedrooms": 4,
        "bathrooms": 5,
        "price": 50_000_000,
        "observed_date": "2026-10-20",
        "source": "test",
    }
    return {**row, **changes}


def clean(*rows):
    return clean_listings(pd.DataFrame(list(rows)))


@pytest.mark.parametrize(
    "text, marla",
    [("5 Marla", 5.0), ("1 Kanal", 20.0), ("375 Sq. Yd.", 15.0), ("450 Sq. Ft.", 2.0),
     ("1.5 Kanal", 30.0), ("1,200 Sq. Yd.", 48.0), ("unknown", None)],
)
def test_area_text_becomes_225_square_foot_marla(text, marla):
    assert marla_from_text(text) == marla


@pytest.mark.parametrize(
    "city, text, expected",
    [
        ("Lahore", "DHA Phase 6, DHA Defence", ("DHA Defence", "DHA Phase 6")),
        ("Lahore", "DHA Phase 5 - Block G, DHA Phase 5", ("DHA Defence", "DHA Phase 5 - Block G")),
        ("Lahore", "Mustafa Town, Lahore", ("Mustafa Town", None)),
        ("Lahore", "Punjab Coop Housing Society", ("Punjab Coop Housing Society", None)),
        ("Karachi", "Bahria Town - Ali Block, Bahria Town - Precinct 12",
         ("Bahria Town Karachi", "Bahria Town - Precinct 12")),
        ("Karachi", "Gulshan-e-Iqbal - Block 5, Gulshan-e-Iqbal",
         ("Gulshan-e-Iqbal", "Gulshan-e-Iqbal - Block 5")),
    ],
)
def test_place_text_becomes_locality_and_sublocality(city, text, expected):
    assert split_place(city, text) == expected


def test_october_snapshot_is_mapped_to_the_common_columns():
    raw = pd.DataFrame(
        [{"city": "Lahore", "area_name": "DHA Defence", "subarea_name": None, "type": "Flats",
          "area_marla": 5.0, "rooms": 0, "baths": 2, "price": 9_000_000,
          "updated_at": 1_792_500_000}]
    )

    result = standardise_oct_snapshot(raw)

    assert list(result.columns) == COMMON_COLUMNS
    assert result.iloc[0]["property_type"] == "Flat"
    assert result.iloc[0]["observed_date"].startswith("2026-10")


def test_zero_rooms_are_missing_not_zero():
    result, _ = clean(listing(bedrooms=0, bathrooms=0))

    assert result[["bedrooms", "bathrooms"]].isna().all(axis=None)


def test_expensive_but_consistent_property_is_kept():
    result, _ = clean(listing(price=900_000_000, area_marla=80.0))

    assert len(result) == 1


@pytest.mark.parametrize(
    "changes",
    [{"price": 65_000}, {"price": 3_500_000_000}, {"area_marla": 4000.0}, {"area_marla": 0.03},
     {"bedrooms": 13}, {"location": None}, {"price": 2_000_000, "area_marla": 100.0},
     {"price": 400_000_000, "area_marla": 2.0}],
)
def test_impossible_rows_are_removed_and_counted(changes):
    result, removed = clean(listing(), listing(**{**changes}))

    assert len(result) == 1
    assert sum(removed.values()) == 1


def test_repeats_are_kept_once_with_the_latest_date():
    result, _ = clean(listing(observed_date="2026-09-01"), listing(observed_date="2026-10-01"))

    assert list(result["observed_date"]) == ["2026-10-01"]
