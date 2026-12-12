"""Pydantic schemas for fish species CRUD and related resources."""
from datetime import date, datetime
from typing import Any, List, Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.fish_species import HabitatType


class SpeciesBase(BaseModel):
    """Shared fields for species create/update."""

    common_name: str = Field(..., max_length=255)
    scientific_name: str = Field(..., max_length=255)
    family: Optional[str] = Field(None, max_length=255)
    order_name: Optional[str] = Field(None, max_length=255)
    class_name: Optional[str] = Field(None, max_length=255)
    habitat_type: Optional[HabitatType] = None
    image_url: Optional[str] = Field(None, max_length=512)
    description: Optional[str] = None
    depth_min: Optional[float] = Field(None, ge=0)
    depth_max: Optional[float] = Field(None, ge=0)
    temp_min: Optional[float] = None
    temp_max: Optional[float] = None
    salinity_min: Optional[float] = Field(None, ge=0)
    salinity_max: Optional[float] = Field(None, ge=0)
    oxygen_min: Optional[float] = Field(None, ge=0)
    oxygen_max: Optional[float] = Field(None, ge=0)
    diet: Optional[str] = Field(None, max_length=255)
    reproduction: Optional[str] = None


class SpeciesCreate(SpeciesBase):
    """Payload for creating a species."""


class SpeciesUpdate(BaseModel):
    """Payload for partial updates - all fields optional."""

    common_name: Optional[str] = Field(None, max_length=255)
    family: Optional[str] = Field(None, max_length=255)
    order_name: Optional[str] = Field(None, max_length=255)
    class_name: Optional[str] = Field(None, max_length=255)
    habitat_type: Optional[HabitatType] = None
    image_url: Optional[str] = Field(None, max_length=512)
    description: Optional[str] = None
    depth_min: Optional[float] = Field(None, ge=0)
    depth_max: Optional[float] = Field(None, ge=0)
    temp_min: Optional[float] = None
    temp_max: Optional[float] = None
    salinity_min: Optional[float] = Field(None, ge=0)
    salinity_max: Optional[float] = Field(None, ge=0)
    oxygen_min: Optional[float] = Field(None, ge=0)
    oxygen_max: Optional[float] = Field(None, ge=0)
    diet: Optional[str] = Field(None, max_length=255)
    reproduction: Optional[str] = None


class SpeciesRead(SpeciesBase):
    """Species representation returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class SpeciesListResponse(BaseModel):
    """Paginated species listing."""

    total: int
    page: int
    page_size: int
    items: List[SpeciesRead]


class ConservationStatusRead(BaseModel):
    """IUCN assessment representation."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    species_id: int
    iucn_category: str
    assessment_date: Optional[date] = None
    population_trend: Optional[str] = None
    population_range: Optional[str] = None
    threats: Optional[Any] = None
    created_at: datetime


class OccurrenceRead(BaseModel):
    """Occurrence representation (nested under species endpoints)."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    species_id: int
    latitude: float
    longitude: float
    event_date: Optional[date] = None
    organism_quantity: Optional[int] = None
    recorded_by: Optional[str] = None
    source: Optional[str] = None