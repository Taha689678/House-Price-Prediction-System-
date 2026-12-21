"""Business logic behind the prediction endpoints.

A request is answered only for places, property types and sizes that the
training data actually contains.
"""

from datetime import date
from typing import Any

from app.core.exceptions import ModelNotAvailableError, UnreliableEstimateError
from app.schemas.prediction import (
    LocalitiesResponse,
    Locality,
    ModelInfoResponse,
    PredictionRequest,
    PredictionResponse,
)
from app.services.model_service import ModelService
from ml.features import FEW_LOCALITY_ROWS, FEW_TYPE_ROWS, MIN_SUPPORTED_ROWS
from ml.localities import LocalityError, resolve_locality
from ml.predict import predict_price
from ml.sources import PRICE_LIMITS

MAX_BEDROOMS_PER_MARLA = 2
STALE_AFTER_DAYS = 180


def supported_types(metadata: dict[str, Any]) -> dict[str, list[str]]:
    """City -> property types with enough training rows to be offered."""
    return {
        city: sorted(kind for kind, rows in kinds.items() if rows >= MIN_SUPPORTED_ROWS)
        for city, kinds in metadata.get("coverage", {}).items()
    }


def _check_request(request: PredictionRequest, metadata: dict[str, Any]) -> tuple[str, str | None]:
    offered = supported_types(metadata).get(request.city, [])
    if request.property_type not in offered:
        raise UnreliableEstimateError(
            f"There is not enough data to price a {request.property_type} in {request.city}. "
            f"Available there: {', '.join(offered) or 'nothing'}."
        )
    try:
        location, sublocation = resolve_locality(
            metadata["catalogue"], request.city, request.location, request.sublocation
        )
    except LocalityError as error:
        raise UnreliableEstimateError(str(error), error.suggestions) from error

    low, high = metadata["area_limits"][request.property_type]
    if not low <= request.area_marla <= high:
        raise UnreliableEstimateError(
            f"For this property type the area must be between {low:g} and {high:g} marla."
        )
    if request.bedrooms > request.area_marla * MAX_BEDROOMS_PER_MARLA:
        raise UnreliableEstimateError(
            f"{request.bedrooms} bedrooms do not fit in {request.area_marla:g} marla. "
            "Check the area and bedrooms."
        )
    return location, sublocation


def _warnings(
    request: PredictionRequest, listings: int, of_type: int, last_date: str
) -> list[str]:
    notes = [
        f"Based on asking prices listed up to {last_date}, not on completed sales. "
        "This is not a property valuation."
    ]
    if (date.today() - date.fromisoformat(last_date)).days > STALE_AFTER_DAYS:
        notes.append("The data is more than six months old. Prices may have moved.")
    if listings < FEW_LOCALITY_ROWS:
        notes.append(
            f"Only {listings} listings from this locality were used, so treat this with care."
        )
    if listings >= FEW_LOCALITY_ROWS and of_type < FEW_TYPE_ROWS:
        notes.append(
            f"Only {of_type} of this type from this locality were used, so treat this with care."
        )
    if request.city == "Karachi":
        notes.append("Karachi is based on a much smaller, one-week sample of houses.")
    return notes


def _size_warning(request: PredictionRequest, usual: list[float] | None) -> list[str]:
    if usual is None or usual[0] <= request.area_marla <= usual[1]:
        return []
    return [
        f"This is an unusual size: most homes of this type in our data are {usual[0]:g} to "
        f"{usual[1]:g} marla. The estimate can be far off."
    ]


def make_prediction(request: PredictionRequest, model_service: ModelService) -> PredictionResponse:
    model, metadata = model_service.load()
    location, sublocation = _check_request(request, metadata)
    usual = metadata.get("typical_area", {}).get(request.property_type)

    features = {**request.model_dump(), "location": location, "sublocation": sublocation}
    price = predict_price(model, features)
    if price < PRICE_LIMITS[0]:
        raise UnreliableEstimateError(
            "The model cannot estimate this combination reliably. Check the area and room counts."
        )

    evaluation = metadata["evaluation"]
    entry = metadata["catalogue"][request.city][location]
    listings = entry["listings"]
    data = metadata["data"]
    spread = evaluation["range"].get("by_city", {}).get(request.city, evaluation["range"])
    return PredictionResponse(
        predicted_price=price,
        price_low=price * spread["low_factor"],
        price_high=price * spread["high_factor"],
        model_name=metadata["model_name"],
        model_version=metadata["model_version"],
        city=request.city,
        location=location,
        sublocation=sublocation,
        locality_listings=listings,
        typical_percent_error=evaluation["by_city"].get(request.city, {}).get(
            "median_percent_error"
        ),
        data_first_date=data["first_date"],
        data_last_date=data["last_date"],
        warnings=_warnings(
            request, listings, entry["types"].get(request.property_type, 0), data["last_date"]
        ) + _size_warning(request, usual),
    )


def list_localities(city: str, model_service: ModelService) -> LocalitiesResponse:
    _, metadata = model_service.load()
    return LocalitiesResponse(
        city=city,
        property_types=supported_types(metadata).get(city, []),
        localities=[
            Locality(name=name, listings=entry["listings"],
                     sublocations=sorted(entry["sublocations"]))
            for name, entry in sorted(metadata["catalogue"].get(city, {}).items())
        ],
    )


def describe_model(model_service: ModelService) -> ModelInfoResponse:
    try:
        _, metadata = model_service.load()
    except ModelNotAvailableError as error:
        return ModelInfoResponse(available=False, message=str(error))

    shown = {key: metadata[key] for key in ModelInfoResponse.model_fields if key in metadata}
    return ModelInfoResponse(
        **shown,
        available=True,
        message="A trained model is available.",
        supported=supported_types(metadata),
    )
