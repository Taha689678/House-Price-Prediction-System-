"""Business logic behind the prediction endpoints."""

from app.core.exceptions import UnreliableEstimateError
from app.schemas.prediction import ModelInfoResponse, PredictionRequest, PredictionResponse
from app.services.model_service import TRAINING_REQUIRED_MESSAGE, ModelService
from ml.clean import PRICE_RANGE
from ml.predict import predict_price


def make_prediction(request: PredictionRequest, model_service: ModelService) -> PredictionResponse:
    model = model_service.get_model()
    price = predict_price(model, request.model_dump())
    if price < PRICE_RANGE[0]:
        raise UnreliableEstimateError(
            "The model cannot estimate this combination reliably. Check the area and room counts."
        )
    model_name = model_service.get_metadata().get("model_name", "unknown")
    return PredictionResponse(predicted_price=price, model_name=model_name)


def describe_model(model_service: ModelService) -> ModelInfoResponse:
    if not model_service.is_available:
        return ModelInfoResponse(available=False, message=TRAINING_REQUIRED_MESSAGE)

    metadata = model_service.get_metadata()
    return ModelInfoResponse(
        available=True,
        message="A trained model is available.",
        model_name=metadata.get("model_name"),
        trained_at=metadata.get("trained_at"),
        features=metadata.get("features", []),
        metrics=metadata.get("metrics", {}),
        typical_percent_error=metadata.get("typical_percent_error"),
    )
