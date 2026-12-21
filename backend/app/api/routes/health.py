from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.schemas.health import HealthResponse
from app.services.model_service import ModelService, get_model_service

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check(
    settings: Settings = Depends(get_settings),
    model_service: ModelService = Depends(get_model_service),
) -> HealthResponse:
    return HealthResponse(
        status="ok", service=settings.app_name, model_available=model_service.is_available
    )
