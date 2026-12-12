"""Simulator endpoints: run climate impact simulations and fetch results."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.climate_projection import ClimateProjection
from app.models.fish_species import FishSpecies
from app.schemas.prediction import (
    SimulatorResultRead,
    SimulatorRunRequest,
    SimulatorRunResponse,
)

router = APIRouter(prefix="/simulator", tags=["simulator"])


@router.post("/run", response_model=SimulatorRunResponse)
async def run_simulation(
    payload: SimulatorRunRequest,
    db: AsyncSession = Depends(get_db),
) -> SimulatorRunResponse:
    """Run a climate scenario simulation for a species in a region/year.

    Delegates to the ClimateScenarioEngine (CMIP6-based) and persists the
    projection so results are reproducible and shareable by id.
    """
    from app.ml.climate_scenarios import ClimateScenarioEngine

    species = await db.get(FishSpecies, payload.species_id)
    if species is None:
        raise HTTPException(status_code=404, detail="Species not found")

    # Reuse an existing projection if one is already stored.
    existing = (
        await db.execute(
            select(ClimateProjection).where(
                ClimateProjection.species_id == payload.species_id,
                ClimateProjection.region == payload.region,
                ClimateProjection.year == payload.year,
                ClimateProjection.scenario == payload.scenario,
            )
        )
    ).scalars().first()
    if existing is not None:
        return SimulatorRunResponse(status="cached", result=SimulatorResultRead.model_validate(existing))

    engine = ClimateScenarioEngine()
    projection = engine.get_projection(payload.region, payload.year, payload.scenario)

    record = ClimateProjection(
        species_id=payload.species_id,
        region=payload.region,
        year=payload.year,
        scenario=payload.scenario,
        temp_change=projection.temp_change,
        ph_change=projection.ph_change,
        oxygen_change=projection.oxygen_change,
        habitat_suitability_change=projection.habitat_suitability_change,
        confidence_low=projection.confidence_low,
        confidence_high=projection.confidence_high,
    )
    db.add(record)
    await db.flush()
    return SimulatorRunResponse(status="completed", result=SimulatorResultRead.model_validate(record))


@router.get("/results/{result_id}", response_model=SimulatorResultRead)
async def get_simulation_result(
    result_id: int, db: AsyncSession = Depends(get_db)
):
    """Fetch a stored simulation result by id."""
    record = await db.get(ClimateProjection, result_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Simulation result not found")
    return record