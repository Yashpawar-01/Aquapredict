"""Conservation endpoints: recommendations and threat aggregation."""
from typing import Any, Dict, List

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.conservation_recommendation import ConservationRecommendation
from app.models.conservation_status import ConservationStatus
from app.models.fish_species import FishSpecies
from app.schemas.prediction import ConservationRecommendationRead

router = APIRouter(prefix="/conservation", tags=["conservation"])


@router.get(
    "/recommendations/{species_id}",
    response_model=List[ConservationRecommendationRead],
)
async def get_recommendations(
    species_id: int,
    priority: int = Query(None, ge=1, le=5, description="Filter by priority (1 = highest)"),
    db: AsyncSession = Depends(get_db),
) -> List[ConservationRecommendation]:
    """Return conservation action recommendations for a species, by priority."""
    species = await db.get(FishSpecies, species_id)
    if species is None:
        raise HTTPException(status_code=404, detail="Species not found")

    stmt = select(ConservationRecommendation).where(
        ConservationRecommendation.species_id == species_id
    )
    if priority is not None:
        stmt = stmt.where(ConservationRecommendation.priority == priority)
    stmt = stmt.order_by(ConservationRecommendation.priority.asc().nullslast())
    rows = (await db.execute(stmt)).scalars().all()
    return list(rows)


@router.get("/threats")
async def aggregated_threats(
    category: str = Query(
        None, description="Only threats for species in this IUCN category (e.g. EN, CR)"
    ),
    limit: int = Query(50, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    """Aggregate IUCN threat codes across assessments, most common first.

    Threats are stored as JSON lists on conservation statuses; this endpoint
    flattens them into a frequency table for dashboards.
    """
    stmt = select(ConservationStatus.iucn_category, ConservationStatus.threats)
    if category:
        stmt = stmt.where(ConservationStatus.iucn_category == category.upper())
    rows = (await db.execute(stmt)).all()

    threat_counts: Dict[str, Dict[str, Any]] = {}
    species_affected: Dict[str, int] = {}
    for iucn_cat, threats in rows:
        if not isinstance(threats, list):
            continue
        for threat in threats:
            if not isinstance(threat, dict):
                continue
            key = threat.get("name") or threat.get("code") or "unknown"
            entry = threat_counts.setdefault(
                key, {"name": key, "code": threat.get("code"), "count": 0, "scopes": {}}
            )
            entry["count"] += 1
            scope = threat.get("scope", "unknown")
            entry["scopes"][scope] = entry["scopes"].get(scope, 0) + 1
            species_affected[key] = species_affected.get(key, 0) + 1

    ranked = sorted(threat_counts.values(), key=lambda t: t["count"], reverse=True)[:limit]
    return {
        "total_assessments": len(rows),
        "unique_threats": len(threat_counts),
        "threats": ranked,
    }