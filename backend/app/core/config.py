"""Application settings, read from environment variables or backend/.env."""

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        extra="ignore",
        protected_namespaces=(),
    )

    app_name: str = "House Price Prediction API"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    model_path: Path = Path("saved_models/house_price_model.joblib")
    model_metadata_path: Path = Path("saved_models/model_metadata.json")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    def resolve(self, path: Path) -> Path:
        """Turn a path relative to backend/ into an absolute path."""
        return path if path.is_absolute() else BACKEND_DIR / path


@lru_cache
def get_settings() -> Settings:
    return Settings()
