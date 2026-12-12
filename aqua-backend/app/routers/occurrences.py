"""Occurrence endpoints: spatial queries and heatmap aggregation."""
from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.fish_occurrence import FishOccurrence
from app.schemas.occurrence import (
    HeatmapPoint,
    HeatmapResponse,
    OccurrenceListResponse,
    OccurrenceRead,
)

router = APIRouter(prefix="/occurrences", tags=["occurrences"])


@router.get("", response_model=OccurrenceListResponse)
async def list_occurrences(
    page: int = Query(1, ge=1),
    page_size: int = Query(100, ge=1, le=1000),
    species_id: Optional[int] = Query(None, description="Filter by species"),
    min_lon: Optional[float] = Query(None, ge=-180, le=180),
    min_lat: Optional[float] = Query(None, ge=-90, le=90),
    max_lon: Optional[float] = Query(None, ge=-180, le=180),
    max_lat: Optional[float] = Query(None, ge=-90, le=90),
    source: Optional[str] = Query(None, description="Filter by data source"),
    db: AsyncSession = Depends(get_db),
) -> OccurrenceListResponse:
    """List occurrences with optional bounding-box and species filters."""
    stmt = select(FishOccurrence)
    count_stmt = select(func.count(FishOccurrence.id))

    if species_id is not None:
        stmt = stmt.where(FishOccurrence.species_id == species_id)
        count_stmt = count_stmt.where(FishOccurrence.species_id == species_id)
    if source is not None:
        stmt = stmt.where(FishOccurrence.source == source)
        count_stmt = count_stmt.where(FishOccurrence.source == source)
    if None not in (min_lon, min_lat, max_lon, max_lat):
        stmt = stmt.where(
            FishOccurrence.longitude >= min_lon,
            FishOccurrence.longitude <= max_lon,
            FishOccurrence.latitude >= min_lat,
            FishOccurrence.latitude <= max_lat,
        )
        count_stmt = count_stmt.where(
            FishOccurrence.longitude >= min_lon,
            FishOccurrence.longitude <= max_lon,
            FishOccurrence.latitude >= min_lat,
            FishOccurrence.latitude <= max_lat,
        )

    total = (await db.execute(count_stmt)).scalar_one()
    stmt = (
        stmt.order_by(FishOccurrence.id)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    rows = (await db.execute(stmt)).scalars().all()
    return OccurrenceListResponse(
        total=total, page=page, page_size=page_size, items=list(rows)
    )


@router.get("/heatmap", response_model=HeatmapResponse)
async def occurrence_heatmap(
    species_id: Optional[int] = Query(None, description="Restrict to one species"),
    cell_size: float = Query(1.0, ge=0.1, le=10.0, description="Grid cell size in degrees"),
    db: AsyncSession = Depends(get_db),
) -> HeatmapResponse:
    """Aggregate occurrences into a coarse lat/lon grid for map heatmaps.

    Binning is done in SQL by rounding coordinates to the grid, which keeps
    the payload small even for millions of GBIF records.
    """
    stmt = (
        select(
            func.round(FishOccurrence.latitude, 1).label("lat"),
            func.round(FishOccurrence.longitude, 1).label("lon"),
            func.count(FishOccurrence.id).label("count"),
            func.sum(FishOccurrence.organism_quantity).label("total_qty"),
        )
        .group_by("lat", "lon")
        .order_by(func.count(FishOccurrence.id).desc())
        .limit(5000)
    )
    if species_id is not None:
        stmt = stmt.where(FishOccurrence.species_id == species_id)

    rows = (await db.execute(stmt)).all()
    points = [
        HeatmapPoint(
            latitude=float(r.lat),
            longitude=float(r.lon),
            count=int(r.count),
            total_quantity=int(r.total_qty) if r.total_qty is not None else None,
        )
        for r in rows
    ]
    return HeatmapResponse(
        species_id=species_id,
        cell_size_deg=cell_size,
        total_points=sum(p.count for p in points),
        points=points,
    )