"""Application configuration via environment variables (.env supported)."""
from functools import lru_cache
from typing import List, Optional

try:  # pydantic-settings (pydantic v2)
    from pydantic_settings import BaseSettings, SettingsConfigDict
except ImportError:  # pragma: no cover - fallback for pydantic v1
    from pydantic import BaseSettings  # type: ignore

    class SettingsConfigDict(dict):  # type: ignore
        pass


class Settings(BaseSettings):
    """Central application settings loaded from environment / .env file."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # --- Application ---
    APP_NAME: str = "AquaPredict API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    CORS_ORIGIN_REGEX: Optional[str] = r"^https://[a-z0-9-]+\.onrender\.com$"

    # --- Database (PostgreSQL + PostGIS) ---
    DATABASE_URL: str = (
        "postgresql+asyncpg://postgres:postgres@localhost:5432/aquapredict"
    )
    DB_ECHO: bool = False

    # --- External data source API keys ---
    GBIF_API_KEY: Optional[str] = None
    IUCN_API_KEY: Optional[str] = None
    FISHBASE_API_KEY: Optional[str] = None
    NOAA_API_KEY: Optional[str] = None

    # --- Ingestion ---
    INGESTION_RATE_LIMIT_RPS: float = 2.0  # requests per second
    INGESTION_TIMEOUT: float = 30.0

    # --- ML ---
    MODEL_ARTIFACT_DIR: str = "app/ml/artifacts"
    RANDOM_SEED: int = 42


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance."""
    return Settings()


settings = get_settings()