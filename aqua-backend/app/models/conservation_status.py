"""ConservationStatus ORM model - IUCN Red List assessments per species."""
from datetime import date, datetime
from typing import Any, Optional

from sqlalchemy import (
    JSON,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

# IUCN Red List categories, ordered from least to most threatened.
IUCN_CATEGORIES = ("LC", "NT", "VU", "EN", "CR", "EW", "EX", "DD")


class ConservationStatus(Base):
    """An IUCN Red List assessment for a fish species.

    ``threats`` holds a JSON list of threat objects, e.g.
    ``[{"code": "5.2", "name": "Fishing & harvesting", "scope": "high"}]``.
    """

    __tablename__ = "conservation_statuses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    species_id: Mapped[int] = mapped_column(
        ForeignKey("fish_species.id", ondelete="CASCADE"), nullable=False, index=True
    )
    iucn_category: Mapped[str] = mapped_column(String(2), nullable=False, index=True)
    assessment_date: Mapped[Optional[date]] = mapped_column(Date)
    population_trend: Mapped[Optional[str]] = mapped_column(String(64))
    population_range: Mapped[Optional[str]] = mapped_column(String(255))
    threats: Mapped[Optional[Any]] = mapped_column(JSON)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    species = relationship("FishSpecies", back_populates="conservation_statuses")

    def __repr__(self) -> str:  # pragma: no cover
        return f"<ConservationStatus species_id={self.species_id} {self.iucn_category}>"