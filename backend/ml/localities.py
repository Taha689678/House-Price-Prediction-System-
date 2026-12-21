"""Locality names: tidying, matching typed text and listing what exists.

The catalogue is built from the training rows, so the application only offers
and accepts places the model has actually seen.
"""

import difflib
import re

import pandas as pd

# Keys are (city, matching key of an older or shorter spelling).
ALIASES = {
    ("Karachi", "gulshaneiqbaltown"): "gulshaneiqbal",
    ("Karachi", "bahriatown"): "bahriatownkarachi",
}

Catalogue = dict[str, dict[str, dict]]


class LocalityError(ValueError):
    def __init__(self, message: str, suggestions: list[str] | None = None) -> None:
        super().__init__(message)
        self.suggestions = suggestions or []


def tidy_name(text) -> str | None:
    """Remove surplus spaces. Missing or blank values become None."""
    if not isinstance(text, str):
        return None
    return " ".join(text.split()) or None


def match_key(text: str) -> str:
    """Ignore capitals, spaces and punctuation when comparing names."""
    return re.sub(r"[^a-z0-9]", "", text.casefold())


def build_catalogue(data: pd.DataFrame) -> Catalogue:
    """city -> locality -> listing count, counts by type and sub-localities."""
    catalogue: Catalogue = {}
    for (city, location), group in data.groupby(["city", "location"], sort=True):
        catalogue.setdefault(city, {})[location] = {
            "listings": int(len(group)),
            "types": {k: int(v) for k, v in group["property_type"].value_counts().items()},
            "sublocations": {
                k: int(v) for k, v in group["sublocation"].dropna().value_counts().items()
            },
        }
    return catalogue


def _find(city: str, typed: str, names) -> str | None:
    key = match_key(typed)
    key = ALIASES.get((city, key), key)
    return next((name for name in names if match_key(name) == key), None)


def _close(typed: str, names) -> list[str]:
    by_key = {match_key(name): name for name in names}
    found = difflib.get_close_matches(match_key(typed), list(by_key), n=3, cutoff=0.75)
    return [by_key[key] for key in found]


def resolve_locality(
    catalogue: Catalogue, city: str, location: str, sublocation: str | None = None
) -> tuple[str, str | None]:
    """Return the stored spelling, or explain why the place is not accepted."""
    localities = catalogue.get(city, {})
    name = _find(city, location, localities)
    if name is None:
        others = [other for other in catalogue if _find(other, location, catalogue[other])]
        suggestions = _close(location, localities)
        if others:
            message = (
                f"'{location}' is not a locality in {city} in our data. "
                f"It appears under {', '.join(others)}."
            )
        else:
            message = f"'{location}' is not a locality in {city} in our data."
        if suggestions:
            message += f" Did you mean: {', '.join(suggestions)}?"
        raise LocalityError(message, suggestions)

    if not isinstance(sublocation, str) or not sublocation:
        return name, None
    known = localities[name]["sublocations"]
    found = _find(city, sublocation, known)
    if found is None:
        raise LocalityError(
            f"'{sublocation}' is not a known part of {name}, {city}. "
            "Leave it empty if you are not sure.",
            _close(sublocation, known),
        )
    return name, found
