"""Domain errors and how they are turned into HTTP responses."""

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse


class ModelNotAvailableError(Exception):
    """Raised when there is no usable trained model."""


class UnreliableEstimateError(Exception):
    """Raised when the model returns a price that cannot be real."""


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(ModelNotAvailableError)
    async def handle_model_not_available(_: Request, error: ModelNotAvailableError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"detail": str(error)},
        )

    @app.exception_handler(UnreliableEstimateError)
    async def handle_unreliable_estimate(_: Request, error: UnreliableEstimateError) -> JSONResponse:
        return JSONResponse(status_code=422, content={"detail": str(error)})
