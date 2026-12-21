"""Request and response contracts for prediction endpoints.

Allowed values and limits come from the ML code, so the API accepts only what
the training data covers.
"""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from ml.clean import AREA_RANGE, MAX_ROOMS
from ml.features import CITIES, PROPERTY_TYPES


class PredictionRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    city: Literal[CITIES]
    location: str = Field(min_length=2, max_length=200)
    property_type: Literal[PROPERTY_TYPES]
    area_marla: float = Field(ge=AREA_RANGE[0], le=AREA_RANGE[1])
    bedrooms: int = Field(ge=1, le=MAX_ROOMS)
    bathrooms: int = Field(ge=1, le=MAX_ROOMS)


class PredictionResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    predicted_price: float
    currency: str = "PKR"
    model_name: str


class ModelInfoResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    available: bool
    message: str
    model_name: str | None = None
    trained_at: str | None = None
    features: list[str] = []
    metrics: dict[str, float] = {}
    typical_percent_error: float | None = None
