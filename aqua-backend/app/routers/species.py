"""Species endpoints: listing, detail, occurrences, conservation status."""
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.conservation_status import ConservationStatus
from app.models.fish_occurrence import FishOccurrence
from app.models.fish_species import FishSpecies, HabitatType
from app.schemas.species import (
    ConservationStatusRead,
    OccurrenceRead,
    SpeciesListResponse,
    SpeciesRead,
)

router = APIRouter(prefix="/species", tags=["species"])


@router.get("", response_model=SpeciesListResponse)
async def list_species(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    habitat: Optional[HabitatType] = Query(None, description="Filter by habitat type"),
    search: Optional[str] = Query(None, description="Search common/scientific name"),
    family: Optional[str] = Query(None, description="Filter by taxonomic family"),
    db: AsyncSession = Depends(get_db),
) -> SpeciesListResponse:
    """Return a paginated, filterable list of fish species."""
    stmt = select(FishSpecies)
    count_stmt = select(func.count(FishSpecies.id))

    if habitat is not None:
        stmt = stmt.where(FishSpecies.habitat_type == habitat)
        count_stmt = count_stmt.where(FishSpecies.habitat_type == habitat)
    if family is not None:
        stmt = stmt.where(FishSpecies.family.ilike(family))
        count_stmt = count_stmt.where(FishSpecies.family.ilike(family))
    if search:
        pattern = f"%{search}%"
        cond = or_(
            FishSpecies.common_name.ilike(pattern),
            FishSpecies.scientific_name.ilike(pattern),
        )
        stmt = stmt.where(cond)
        count_stmt = count_stmt.where(cond)

    total = (await db.execute(count_stmt)).scalar_one()
    stmt = (
        stmt.order_by(FishSpecies.common_name)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    rows = (await db.execute(stmt)).scalars().all()
    return SpeciesListResponse(
        total=total, page=page, page_size=page_size, items=list(rows)
    )


@router.get("/{species_id}", response_model=SpeciesRead)
async def get_species(species_id: int, db: AsyncSession = Depends(get_db)) -> SpeciesRead:
    """Return a single species by id."""
    species = await db.get(FishSpecies, species_id)
    if species is None:
        raise HTTPException(status_code=404, detail="Species not found")
    return species


@router.get("/{species_id}/occurrences", response_model=List[OccurrenceRead])
async def get_species_occurrences(
    species_id: int,
    limit: int = Query(500, ge=1, le=5000),
    db: AsyncSession = Depends(get_db),
) -> List[OccurrenceRead]:
    """Return georeferenced occurrence records for a species."""
    species = await db.get(FishSpecies, species_id)
    if species is None:
        raise HTTPException(status_code=404, detail="Species not found")

    stmt = (
        select(FishOccurrence)
        .where(FishOccurrence.species_id == species_id)
        .order_by(FishOccurrence.event_date.desc().nullslast())
        .limit(limit)
    )
    rows = (await db.execute(stmt)).scalars().all()
    return list(rows)


@router.get("/{species_id}/conservation", response_model=List[ConservationStatusRead])
async def get_species_conservation(
    species_id: int, db: AsyncSession = Depends(get_db)
) -> List[ConservationStatusRead]:
    """Return IUCN conservation assessments for a species, newest first."""
    species = await db.get(FishSpecies, species_id)
    if species is None:
        raise HTTPException(status_code=404, detail="Species not found")

    stmt = (
        select(ConservationStatus)
        .where(ConservationStatus.species_id == species_id)
        .order_by(ConservationStatus.assessment_date.desc().nullslast())
    )
    rows = (await db.execute(stmt)).scalars().all()
    return list(rows)