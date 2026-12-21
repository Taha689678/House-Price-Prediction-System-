"""Request and response contracts for prediction endpoints.

Allowed values come from the ML code. Which localities, types and sizes are
accepted depends on the training data and is checked by the service.
"""

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from ml.features import CITIES, PROPERTY_TYPES
from ml.sources import AREA_LIMITS, MAX_ROOMS


class PredictionRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    city: Literal[CITIES]
    location: str = Field(min_length=2, max_length=200)
    sublocation: str | None = Field(default=None, max_length=200)
    property_type: Literal[PROPERTY_TYPES]
    area_marla: float = Field(ge=AREA_LIMITS[0], le=AREA_LIMITS[1])
    bedrooms: int = Field(ge=1, le=MAX_ROOMS)
    bathrooms: int = Field(ge=1, le=MAX_ROOMS)


class PredictionResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    predicted_price: float
    price_low: float
    price_high: float
    currency: str = "PKR"
    model_name: str
    model_version: str
    city: str
    location: str
    sublocation: str | None
    locality_listings: int
    typical_percent_error: float | None
    data_first_date: str
    data_last_date: str
    warnings: list[str]


class Locality(BaseModel):
    name: str
    listings: int
    sublocations: list[str]


class LocalitiesResponse(BaseModel):
    city: str
    property_types: list[str]
    localities: list[Locality]


class ModelInfoResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    available: bool
    message: str
    model_name: str | None = None
    model_version: str | None = None
    trained_at: str | None = None
    selection_rule: str | None = None
    train_rows: int | None = None
    test_rows: int | None = None
    features: list[str] = []
    metrics: dict[str, float] = {}
    baseline_metrics: dict[str, float] = {}
    comparison: list[dict[str, Any]] = []
    feature_importance: dict[str, float] = {}
    evaluation: dict[str, Any] = {}
    experiments: dict[str, Any] = {}
    data: dict[str, Any] = {}
    coverage: dict[str, dict[str, int]] = {}
    supported: dict[str, list[str]] = {}
