"""Loads the trained pipeline and its metadata from disk."""

import json
import logging
from functools import lru_cache
from pathlib import Path
from typing import Any

import joblib

from app.core.config import get_settings
from app.core.exceptions import ModelNotAvailableError

logger = logging.getLogger(__name__)

TRAINING_REQUIRED_MESSAGE = (
    "No trained model is available. Model training is required before predictions can be made."
)


class ModelService:
    def __init__(self, model_path: Path, metadata_path: Path) -> None:
        self._model_path = model_path
        self._metadata_path = metadata_path
        self._model: Any | None = None

    @property
    def is_available(self) -> bool:
        return self._model_path.is_file()

    def get_model(self) -> Any:
        """Return the pipeline, loading it on first use.

        Only load model files you produced yourself: joblib can execute code
        while loading.
        """
        if self._model is None:
            if not self.is_available:
                raise ModelNotAvailableError(TRAINING_REQUIRED_MESSAGE)
            try:
                self._model = joblib.load(self._model_path)
            except Exception as error:
                logger.exception("Could not load model from %s", self._model_path)
                raise ModelNotAvailableError(
                    "The saved model could not be loaded. Please retrain the model."
                ) from error
        return self._model

    def get_metadata(self) -> dict[str, Any]:
        if not self._metadata_path.is_file():
            return {}
        try:
            return json.loads(self._metadata_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            logger.exception("Could not read model metadata")
            return {}


@lru_cache
def get_model_service() -> ModelService:
    settings = get_settings()
    return ModelService(
        model_path=settings.resolve(settings.model_path),
        metadata_path=settings.resolve(settings.model_metadata_path),
    )
