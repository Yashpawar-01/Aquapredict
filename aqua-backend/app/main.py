"""AquaPredict API - fish biodiversity and extinction risk prediction platform."""
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import (
    conservation,
    environment,
    occurrences,
    predictions,
    simulator,
    species,
)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan: ensure PostGIS extension exists on startup."""
    from app.database import init_db

    try:
        await init_db()
    except Exception as exc:  # database may not be available in dev
        print(f"[AquaPredict] DB init skipped: {exc}")
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "Predictive platform for fish habitat suitability, extinction risk, "
        "and climate-change impacts on global fish biodiversity."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["health"])
async def health_check() -> dict:
    """Liveness/readiness probe."""
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


app.include_router(species.router, prefix=settings.API_V1_PREFIX)
app.include_router(occurrences.router, prefix=settings.API_V1_PREFIX)
app.include_router(environment.router, prefix=settings.API_V1_PREFIX)
app.include_router(predictions.router, prefix=settings.API_V1_PREFIX)
app.include_router(simulator.router, prefix=settings.API_V1_PREFIX)
app.include_router(conservation.router, prefix=settings.API_V1_PREFIX)