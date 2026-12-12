"""Pydantic schemas for occurrence records and spatial queries."""
from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator


class OccurrenceBase(BaseModel):
    """Shared occurrence fields."""

    species_id: int
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    event_date: Optional[date] = None
    organism_quantity: Optional[int] = Field(None, ge=0)
    recorded_by: Optional[str] = Field(None, max_length=255)
    source: Optional[str] = Field(None, max_length=255)


class OccurrenceCreate(OccurrenceBase):
    """Payload for creating an occurrence record."""


class OccurrenceRead(OccurrenceBase):
    """Occurrence representation returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class OccurrenceListResponse(BaseModel):
    """Paginated occurrence listing."""

    total: int
    page: int
    page_size: int
    items: List[OccurrenceRead]


class BBoxQuery(BaseModel):
    """Bounding-box spatial filter (WGS84)."""

    min_lon: float = Field(..., ge=-180, le=180)
    min_lat: float = Field(..., ge=-90, le=90)
    max_lon: float = Field(..., ge=-180, le=180)
    max_lat: float = Field(..., ge=-90, le=90)

    @model_validator(mode="after")
    def check_bounds(self) -> "BBoxQuery":
        if self.min_lon > self.max_lon or self.min_lat > self.max_lat:
            raise ValueError("min_lon/min_lat must be <= max_lon/max_lat")
        return self


class HeatmapPoint(BaseModel):
    """Aggregated density point for map heatmaps."""

    latitude: float
    longitude: float
    count: int
    total_quantity: Optional[int] = None


class HeatmapResponse(BaseModel):
    """Heatmap payload: coarse grid cells with occurrence density."""

    species_id: Optional[int] = None
    cell_size_deg: float
    total_points: int
    points: List[HeatmapPoint]