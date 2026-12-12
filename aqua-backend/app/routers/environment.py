"""Environment endpoints: water chemistry/physics observations by region."""
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.environment_data import EnvironmentData
from app.schemas.prediction import EnvironmentDataRead

router = APIRouter(prefix="/environment", tags=["environment"])


async def _latest_observations(
    db: AsyncSession,
    column,
    region: Optional[str],
    limit: int,
) -> List[EnvironmentData]:
    """Fetch latest non-null observations for a given environmental variable."""
    stmt = select(EnvironmentData).where(column.isnot(None))
    if region:
        stmt = stmt.where(EnvironmentData.region_name.ilike(f"%{region}%"))
    stmt = stmt.order_by(EnvironmentData.observation_date.desc().nullslast()).limit(limit)
    return list((await db.execute(stmt)).scalars().all())


@router.get("/temperature", response_model=List[EnvironmentDataRead])
async def temperature(
    region: Optional[str] = Query(None, description="Region name filter"),
    limit: int = Query(200, ge=1, le=2000),
    db: AsyncSession = Depends(get_db),
) -> List[EnvironmentData]:
    """Sea surface and depth water temperature observations."""
    return await _latest_observations(db, EnvironmentData.sea_surface_temp, region, limit)


@router.get("/acidification", response_model=List[EnvironmentDataRead])
async def acidification(
    region: Optional[str] = Query(None),
    limit: int = Query(200, ge=1, le=2000),
    db: AsyncSession = Depends(get_db),
) -> List[EnvironmentData]:
    """Seawater pH observations (ocean acidification monitoring)."""
    return await _latest_observations(db, EnvironmentData.ph, region, limit)


@router.get("/oxygen", response_model=List[EnvironmentDataRead])
async def oxygen(
    region: Optional[str] = Query(None),
    limit: int = Query(200, ge=1, le=2000),
    db: AsyncSession = Depends(get_db),
) -> List[EnvironmentData]:
    """Dissolved oxygen observations (deoxygenation monitoring)."""
    return await _latest_observations(db, EnvironmentData.dissolved_oxygen, region, limit)


@router.get("/region/{name}", response_model=List[EnvironmentDataRead])
async def region_data(
    name: str,
    limit: int = Query(500, ge=1, le=5000),
    db: AsyncSession = Depends(get_db),
) -> List[EnvironmentData]:
    """All environmental observations for a named region."""
    stmt = (
        select(EnvironmentData)
        .where(EnvironmentData.region_name.ilike(f"%{name}%"))
        .order_by(EnvironmentData.observation_date.desc().nullslast())
        .limit(limit)
    )
    rows = list((await db.execute(stmt)).scalars().all())
    if not rows:
        raise HTTPException(status_code=404, detail=f"No data for region '{name}'")
    return rows