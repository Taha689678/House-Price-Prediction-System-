"""FastAPI entry point. Run from backend/: uvicorn app.main:app --reload"""

import logging
import time
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import health, prediction
from app.core.config import get_settings
from app.core.exceptions import ModelNotAvailableError, register_exception_handlers
from app.services.model_service import get_model_service

logger = logging.getLogger("uvicorn.error")


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    """Load the model before the first request, so nobody waits for it."""
    started = time.perf_counter()
    try:
        _model, metadata = get_model_service().load()
        logger.info("Model %s loaded in %.1f s", metadata["model_version"],
                    time.perf_counter() - started)
    except ModelNotAvailableError as error:
        logger.warning("%s", error)
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, version="3.0.0", lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )
    register_exception_handlers(app)

    app.include_router(health.router, prefix="/api")
    app.include_router(prediction.router, prefix="/api")
    return app


app = create_app()
