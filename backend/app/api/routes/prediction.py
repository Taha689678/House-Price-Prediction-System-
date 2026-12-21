from typing import Literal

from fastapi import APIRouter, Depends

from app.schemas.prediction import (
    LocalitiesResponse,
    ModelInfoResponse,
    PredictionRequest,
    PredictionResponse,
)
from app.services.model_service import ModelService, get_model_service
from app.services.prediction_service import describe_model, list_localities, make_prediction
from ml.features import CITIES

router = APIRouter(tags=["prediction"])

UNAVAILABLE = {503: {"description": "No trained model available"}}


@router.post("/predict", response_model=PredictionResponse, responses=UNAVAILABLE)
def predict(
    request: PredictionRequest,
    model_service: ModelService = Depends(get_model_service),
) -> PredictionResponse:
    return make_prediction(request, model_service)


@router.get("/localities", response_model=LocalitiesResponse, responses=UNAVAILABLE)
def localities(
    city: Literal[CITIES],
    model_service: ModelService = Depends(get_model_service),
) -> LocalitiesResponse:
    return list_localities(city, model_service)


@router.get("/model-info", response_model=ModelInfoResponse)
def model_info(model_service: ModelService = Depends(get_model_service)) -> ModelInfoResponse:
    return describe_model(model_service)
