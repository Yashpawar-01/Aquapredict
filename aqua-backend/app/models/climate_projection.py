"""ClimateProjection ORM model - CMIP6-based future projections per species/region."""
from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Float

from app.database import Base

# CMIP6 Shared Socioeconomic Pathways used by the platform.
SSP_SCENARIOS = ("ssp126", "ssp245", "ssp370", "ssp585")


class ClimateProjection(Base):
    """Projected environmental anomaly and habitat impact for a species.

    Values are anomalies relative to the 1970-2000 baseline, produced by
    the ClimateScenarioEngine from CMIP6 model output.
    """

    __tablename__ = "climate_projections"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    species_id: Mapped[int] = mapped_column(
        ForeignKey("fish_species.id", ondelete="CASCADE"), nullable=False, index=True
    )
    region: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    year: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    scenario: Mapped[str] = mapped_column(String(8), nullable=False, index=True)

    temp_change: Mapped[Optional[float]] = mapped_column(Float)
    ph_change: Mapped[Optional[float]] = mapped_column(Float)
    oxygen_change: Mapped[Optional[float]] = mapped_column(Float)
    habitat_suitability_change: Mapped[Optional[float]] = mapped_column(Float)

    confidence_low: Mapped[Optional[float]] = mapped_column(Float)
    confidence_high: Mapped[Optional[float]] = mapped_column(Float)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    species = relationship("FishSpecies", back_populates="climate_projections")

    def __repr__(self) -> str:  # pragma: no cover
        return (
            f"<ClimateProjection species_id={self.species_id} "
            f"{self.region} {self.year} {self.scenario}>"
        )