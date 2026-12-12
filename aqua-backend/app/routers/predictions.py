"""Prediction endpoints: habitat suitability and extinction risk."""
from datetime import datetime, timezone
from typing import List, Optional

import numpy as np
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.environment_data import EnvironmentData
from app.models.fish_species import FishSpecies
from app.models.habitat_prediction import HabitatPrediction
from app.schemas.prediction import (
    ExtinctionRiskRead,
    ExtinctionRiskRequest,
    HabitatPredictionListResponse,
    HabitatPredictionRead,
    HabitatPredictionRequest,
)

router = APIRouter(prefix="/predictions", tags=["predictions"])


def _tolerance_score(value: Optional[float], vmin: Optional[float], vmax: Optional[float]) -> float:
    """Score environmental suitability for one variable against species tolerance.

    Returns 1.0 inside the tolerance range, decaying linearly to 0.0 at
    twice the distance beyond the nearest bound (a Gaussian-like envelope
    approximation used by niche-based species distribution models).
    """
    if value is None or (vmin is None and vmax is None):
        return 0.5  # unknown -> neutral
    if vmin is not None and value < vmin:
        margin = (vmax if vmax is not None else vmin + 1) - vmin
        return float(np.exp(-((vmin - value) / max(margin, 1.0)) ** 2))
    if vmax is not None and value > vmax:
        margin = (vmax - vmin) if vmin is not None else 1.0
        return float(np.exp(-((value - vmax) / max(margin, 1.0)) ** 2))
    return 1.0


@router.post("/habitat", response_model=HabitatPredictionRead)
async def predict_habitat(
    payload: HabitatPredictionRequest,
    db: AsyncSession = Depends(get_db),
) -> HabitatPrediction:
    """Predict habitat suitability at a location for a species.

    Uses the species' tolerance envelope against the nearest environmental
    observation; results are persisted for later retrieval and mapping.
    """
    species = await db.get(FishSpecies, payload.species_id)
    if species is None:
        raise HTTPException(status_code=404, detail="Species not found")

    # Nearest environmental observation (simple lat/lon distance).
    stmt = select(EnvironmentData).order_by(
        (EnvironmentData.latitude - payload.latitude) ** 2
        + (EnvironmentData.longitude - payload.longitude) ** 2
    ).limit(1)
    env = (await db.execute(stmt)).scalars().first()

    scores = [
        _tolerance_score(env.sea_surface_temp if env else None, species.temp_min, species.temp_max),
        _tolerance_score(env.dissolved_oxygen if env else None, species.oxygen_min, species.oxygen_max),
        _tolerance_score(env.salinity if env else None, species.salinity_min, species.salinity_max),
        _tolerance_score(env.depth if env else None, species.depth_min, species.depth_max),
    ]
    suitability = float(np.mean(scores))
    confidence = float(np.std(scores) ** -1) if np.std(scores) > 0 else 0.5
    confidence = min(confidence / 10.0, 1.0)

    prediction = HabitatPrediction(
        species_id=payload.species_id,
        latitude=payload.latitude,
        longitude=payload.longitude,
        suitability_score=round(suitability, 4),
        model_type=payload.model_type,
        confidence=round(confidence, 4),
        prediction_year=payload.prediction_year,
        scenario=payload.scenario,
    )
    db.add(prediction)
    await db.flush()
    return prediction


@router.get("/habitat/{species_id}", response_model=HabitatPredictionListResponse)
async def list_habitat_predictions(
    species_id: int,
    year: Optional[int] = Query(None, description="Filter by prediction year"),
    scenario: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
) -> HabitatPredictionListResponse:
    """Return stored habitat predictions for a species."""
    species = await db.get(FishSpecies, species_id)
    if species is None:
        raise HTTPException(status_code=404, detail="Species not found")

    stmt = select(HabitatPrediction).where(HabitatPrediction.species_id == species_id)
    if year is not None:
        stmt = stmt.where(HabitatPrediction.prediction_year == year)
    if scenario is not None:
        stmt = stmt.where(HabitatPrediction.scenario == scenario)
    stmt = stmt.order_by(HabitatPrediction.created_at.desc())
    rows = list((await db.execute(stmt)).scalars().all())
    return HabitatPredictionListResponse(total=len(rows), items=rows)


@router.post("/extinction-risk", response_model=ExtinctionRiskRead)
async def predict_extinction_risk(
    payload: ExtinctionRiskRequest,
    db: AsyncSession = Depends(get_db),
) -> ExtinctionRiskRead:
    """Estimate extinction risk combining IUCN status, population trend,
    and projected climate stressors.

    The score is a weighted blend:
      * IUCN category baseline (CR=0.9 ... LC=0.05)
      * population trend penalty (declining populations up to +0.2)
      * climate stress from projected temperature/oxygen anomalies.
    """
    from app.ml.climate_scenarios import ClimateScenarioEngine
    from app.models.conservation_status import ConservationStatus

    species = await db.get(FishSpecies, payload.species_id)
    if species is None:
        raise HTTPException(status_code=404, detail="Species not found")

    stmt = (
        select(ConservationStatus)
        .where(ConservationStatus.species_id == payload.species_id)
        .order_by(ConservationStatus.assessment_date.desc().nullslast())
        .limit(1)
    )
    status = (await db.execute(stmt)).scalars().first()

    iucn_baseline = {
        "EX": 1.0, "EW": 0.98, "CR": 0.9, "EN": 0.7, "VU": 0.5,
        "NT": 0.25, "DD": 0.3, "LC": 0.05,
    }
    base = iucn_baseline.get(status.iucn_category, 0.3) if status else 0.3

    trend_penalty = 0.0
    if status and status.population_trend:
        trend = status.population_trend.lower()
        if "rapidly declining" in trend:
            trend_penalty = 0.2
        elif "declining" in trend:
            trend_penalty = 0.1
        elif "increasing" in trend:
            trend_penalty = -0.1

    engine = ClimateScenarioEngine()
    climate_stress = 0.0
    if payload.scenario and payload.projection_year:
        projection = engine.get_projection("global", payload.projection_year, payload.scenario)
        climate_stress = min(
            0.3,
            0.01 * projection.temp_change + 0.02 * abs(projection.oxygen_change),
        )

    risk = float(np.clip(base + trend_penalty + climate_stress, 0.0, 1.0))
    category = (
        "critical" if risk >= 0.75 else "high" if risk >= 0.5 else "moderate" if risk >= 0.25 else "low"
    )

    return ExtinctionRiskRead(
        species_id=payload.species_id,
        risk_score=round(risk, 4),
        risk_category=category,
        confidence_interval=[round(max(0.0, risk - 0.15), 4), round(min(1.0, risk + 0.15), 4)],
        drivers={
            "iucn_status": round(base, 4),
            "population_trend": round(trend_penalty, 4),
            "climate_stress": round(climate_stress, 4),
        },
        projection_year=payload.projection_year,
        scenario=payload.scenario,
        computed_at=datetime.now(timezone.utc),
    )


@router.get("/extinction-risk/{species_id}", response_model=List[ExtinctionRiskRead])
async def list_extinction_risk(
    species_id: int,
    db: AsyncSession = Depends(get_db),
) -> List[ExtinctionRiskRead]:
    """Return stored climate projections interpreted as risk trajectories."""
    from app.models.climate_projection import ClimateProjection

    species = await db.get(FishSpecies, species_id)
    if species is None:
        raise HTTPException(status_code=404, detail="Species not found")

    stmt = (
        select(ClimateProjection)
        .where(ClimateProjection.species_id == species_id)
        .order_by(ClimateProjection.year)
    )
    rows = (await db.execute(stmt)).scalars().all()

    results: List[ExtinctionRiskRead] = []
    for proj in rows:
        # Map habitat suitability loss to a risk score.
        loss = abs(proj.habitat_suitability_change or 0.0)
        risk = float(np.clip(loss, 0.0, 1.0))
        results.append(
            ExtinctionRiskRead(
                species_id=species_id,
                risk_score=round(risk, 4),
                risk_category=(
                    "critical" if risk >= 0.75 else "high" if risk >= 0.5
                    else "moderate" if risk >= 0.25 else "low"
                ),
                confidence_interval=[
                    round(proj.confidence_low or max(0.0, risk - 0.1), 4),
                    round(proj.confidence_high or min(1.0, risk + 0.1), 4),
                ],
                drivers={
                    "temp_change": proj.temp_change or 0.0,
                    "oxygen_change": proj.oxygen_change or 0.0,
                    "ph_change": proj.ph_change or 0.0,
                },
                projection_year=proj.year,
                scenario=proj.scenario,
                computed_at=proj.created_at,
            )
        )
    return results