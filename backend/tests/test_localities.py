"""Locality matching, checked on small made-up rows."""

import pandas as pd
import pytest

from ml.localities import LocalityError, build_catalogue, resolve_locality, tidy_name


def rows(city, location, sublocation=None, property_type="House", count=1):
    row = {
        "city": city,
        "location": location,
        "sublocation": sublocation,
        "property_type": property_type,
    }
    return [row] * count


@pytest.fixture
def catalogue():
    data = pd.DataFrame(
        rows("Lahore", "DHA Defence", "DHA Phase 6", count=3)
        + rows("Lahore", "Johar Town", count=2)
        + rows("Karachi", "Gulshan-e-Iqbal", count=2)
    )
    return build_catalogue(data)


@pytest.mark.parametrize(
    "typed", ["DHA Defence", "dha defence", "  DHA   defence ", "Dha-Defence", "DHADefence"]
)
def test_capitals_spaces_and_hyphens_do_not_matter(catalogue, typed):
    assert resolve_locality(catalogue, "Lahore", typed)[0] == "DHA Defence"


def test_known_old_spelling_is_understood(catalogue):
    assert resolve_locality(catalogue, "Karachi", "Gulshan-e-Iqbal Town")[0] == "Gulshan-e-Iqbal"


def test_unknown_locality_is_rejected_with_suggestions(catalogue):
    with pytest.raises(LocalityError) as error:
        resolve_locality(catalogue, "Lahore", "Johar Twon")

    assert error.value.suggestions == ["Johar Town"]


def test_locality_of_another_city_is_rejected_and_named(catalogue):
    with pytest.raises(LocalityError, match="Karachi"):
        resolve_locality(catalogue, "Lahore", "Gulshan-e-Iqbal")


def test_sublocation_is_matched_the_same_way(catalogue):
    assert resolve_locality(catalogue, "Lahore", "dha defence", "dha phase 6") == (
        "DHA Defence",
        "DHA Phase 6",
    )


def test_sublocation_of_another_locality_is_rejected(catalogue):
    with pytest.raises(LocalityError):
        resolve_locality(catalogue, "Lahore", "Johar Town", "DHA Phase 6")


def test_catalogue_counts_listings_by_property_type(catalogue):
    entry = catalogue["Lahore"]["DHA Defence"]

    assert entry["listings"] == 3
    assert entry["sublocations"] == {"DHA Phase 6": 3}


def test_names_are_tidied():
    assert tidy_name("  Bahria   Town ") == "Bahria Town"
    assert tidy_name(None) is None
    assert tidy_name("  ") is None


def test_a_missing_sublocation_value_is_ignored(catalogue):
    assert resolve_locality(catalogue, "Lahore", "Johar Town", float("nan")) == ("Johar Town", None)
