from fastapi import APIRouter, Depends

from app.schemas.prediction import ModelInfoResponse, PredictionRequest, PredictionResponse
from app.services.model_service import ModelService, get_model_service
from app.services.prediction_service import describe_model, make_prediction

router = APIRouter(tags=["prediction"])


@router.post(
    "/predict",
    response_model=PredictionResponse,
    responses={503: {"description": "No trained model available"}},
)
def predict(
    request: PredictionRequest,
    model_service: ModelService = Depends(get_model_service),
) -> PredictionResponse:
    return make_prediction(request, model_service)


@router.get("/model-info", response_model=ModelInfoResponse)
def model_info(model_service: ModelService = Depends(get_model_service)) -> ModelInfoResponse:
    return describe_model(model_service)
