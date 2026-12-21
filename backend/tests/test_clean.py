"""Cleaning rules, checked on small made-up rows (test fixtures, not a dataset)."""

import pandas as pd

from ml.clean import clean_sales


def listing(**changes):
    row = {
        "property_type": "House",
        "price": 10_000_000,
        "location": "G-10",
        "city": "Islamabad",
        "baths": 3,
        "purpose": "For Sale",
        "bedrooms": 3,
        "date_added": "2019-05-01",
        "agent": "Someone",
        "Area_in_Marla": 5.0,
    }
    return {**row, **changes}


def clean(*rows, **options):
    return clean_sales(pd.DataFrame(list(rows)), **options)[0]


def test_output_has_only_model_columns_without_personal_data():
    result = clean(listing())

    assert list(result.columns) == [
        "city", "location", "property_type", "area_marla",
        "bedrooms", "bathrooms", "price", "date_added",
    ]


def test_rentals_are_removed():
    assert len(clean(listing(), listing(purpose="For Rent", price=50_000))) == 1


def test_impossible_values_are_removed_and_limits_are_kept():
    result = clean(
        listing(price=500_000),
        listing(price=500_000_000),
        listing(Area_in_Marla=400.0),
        listing(price=1),
        listing(price=2_000_000_000),
        listing(Area_in_Marla=0.0),
        listing(Area_in_Marla=800.0),
        listing(bedrooms=13),
        listing(baths=403),
    )

    assert len(result) == 3


def test_zero_rooms_become_missing():
    result = clean(listing(bedrooms=0, baths=0))

    assert result[["bedrooms", "bathrooms"]].isna().all(axis=None)


def test_location_spellings_are_unified():
    result = clean(
        listing(location="Gulshan-E-Iqbal", price=9_000_000),
        listing(location=" Qasim Abad "),
    )

    assert sorted(result["location"]) == ["Gulshan-e-Iqbal", "Qasimabad"]


def test_repeated_listings_are_kept_once_with_the_latest_date():
    result = clean(listing(date_added="2019-05-01"), listing(date_added="2019-07-01", agent="Other"))

    assert list(result["date_added"]) == ["2019-07-01"]


def test_rows_with_known_bad_area_are_removed_by_row_number():
    result = clean(listing(), listing(price=9_000_000), bad_rows=[1])

    assert list(result["price"]) == [10_000_000]


def test_counts_explain_every_removed_row():
    data = pd.DataFrame([listing(), listing(), listing(purpose="For Rent"), listing(price=1)])

    result, removed = clean_sales(data)

    assert len(data) - sum(removed.values()) == len(result)
