"""Pydantic schemas for predictions, simulator runs, and environment data."""
from datetime import date, datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.climate_projection import SSP_SCENARIOS


# ---------------------------------------------------------------------------
# Environment
# ---------------------------------------------------------------------------
class EnvironmentDataRead(BaseModel):
    """Environmental observation representation."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    region_name: str
    latitude: float
    longitude: float
    sea_surface_temp: Optional[float] = None
    water_temp_depth: Optional[float] = None
    dissolved_oxygen: Optional[float] = None
    ph: Optional[float] = None
    salinity: Optional[float] = None
    current_speed: Optional[float] = None
    depth: Optional[float] = None
    observation_date: Optional[date] = None
    source: Optional[str] = None


# ---------------------------------------------------------------------------
# Habitat predictions
# ---------------------------------------------------------------------------
class HabitatPredictionRequest(BaseModel):
    """Request to run a habitat suitability prediction."""

    species_id: int
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    prediction_year: Optional[int] = Field(None, ge=2000, le=2100)
    scenario: Optional[str] = Field(None, description="One of: " + ", ".join(SSP_SCENARIOS))
    model_type: str = Field("ensemble", description="random_forest | xgboost | ensemble")


class HabitatPredictionRead(BaseModel):
    """Stored habitat prediction representation."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    species_id: int
    latitude: float
    longitude: float
    suitability_score: float
    model_type: Optional[str] = None
    confidence: Optional[float] = None
    prediction_year: Optional[int] = None
    scenario: Optional[str] = None
    created_at: datetime


class HabitatPredictionListResponse(BaseModel):
    total: int
    items: List[HabitatPredictionRead]


# ---------------------------------------------------------------------------
# Extinction risk predictions
# ---------------------------------------------------------------------------
class ExtinctionRiskRequest(BaseModel):
    """Request to compute extinction risk for a species."""

    species_id: int
    projection_year: Optional[int] = Field(None, ge=2000, le=2100)
    scenario: Optional[str] = Field(None, description="One of: " + ", ".join(SSP_SCENARIOS))


class ExtinctionRiskRead(BaseModel):
    """Extinction risk assessment output."""

    species_id: int
    risk_score: float = Field(..., ge=0, le=1, description="Probability-weighted risk in [0,1]")
    risk_category: str = Field(..., description="low | moderate | high | critical")
    confidence_interval: List[float] = Field(..., min_length=2, max_length=2)
    drivers: Dict[str, float] = Field(
        default_factory=dict, description="Contribution of each risk factor"
    )
    projection_year: Optional[int] = None
    scenario: Optional[str] = None
    computed_at: datetime


# ---------------------------------------------------------------------------
# Simulator
# ---------------------------------------------------------------------------
class SimulatorRunRequest(BaseModel):
    """Request to run a climate impact simulation for a species/region."""

    species_id: int
    region: str = Field(..., min_length=1, max_length=255)
    year: int = Field(..., ge=2020, le=2100)
    scenario: str = Field("ssp245", description="One of: " + ", ".join(SSP_SCENARIOS))

    scenario_check: Optional[str] = None  # placeholder for docs

    def model_post_init(self, __context: Any) -> None:
        if self.scenario not in SSP_SCENARIOS:
            raise ValueError(f"scenario must be one of {SSP_SCENARIOS}")


class SimulatorResultRead(BaseModel):
    """Result of a completed simulation run."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    species_id: int
    region: str
    year: int
    scenario: str
    temp_change: Optional[float] = None
    ph_change: Optional[float] = None
    oxygen_change: Optional[float] = None
    habitat_suitability_change: Optional[float] = None
    confidence_low: Optional[float] = None
    confidence_high: Optional[float] = None
    created_at: datetime


class SimulatorRunResponse(BaseModel):
    """Response after launching a simulation."""

    status: str
    result: SimulatorResultRead


# ---------------------------------------------------------------------------
# Conservation
# ---------------------------------------------------------------------------
class ConservationRecommendationRead(BaseModel):
    """Conservation recommendation representation."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    species_id: int
    recommendation_type: str
    title: str
    description: Optional[str] = None
    priority: Optional[int] = None
    urgency: Optional[str] = None
    environmental_pressure: Optional[str] = None
    created_at: datetime