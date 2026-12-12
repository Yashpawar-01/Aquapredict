"""FishOccurrence ORM model - georeferenced species observation records."""
from datetime import date, datetime
from typing import Optional

from geoalchemy2 import Geometry
from sqlalchemy import (
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class FishOccurrence(Base):
    """A single georeferenced observation of a fish species.

    ``geometry`` is a PostGIS Point (SRID 4326) used for spatial queries
    (bbox filters, heatmap aggregation, distance-based analysis).
    """

    __tablename__ = "fish_occurrences"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    species_id: Mapped[int] = mapped_column(
        ForeignKey("fish_species.id", ondelete="CASCADE"), nullable=False, index=True
    )
    latitude: Mapped[float] = mapped_column(nullable=False)
    longitude: Mapped[float] = mapped_column(nullable=False)
    geometry = mapped_column(Geometry(geometry_type="POINT", srid=4326), nullable=True)
    event_date: Mapped[Optional[date]] = mapped_column(Date, index=True)
    organism_quantity: Mapped[Optional[int]] = mapped_column(Integer)
    recorded_by: Mapped[Optional[str]] = mapped_column(String(255))
    source: Mapped[Optional[str]] = mapped_column(String(255), index=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    species = relationship("FishSpecies", back_populates="occurrences")

    def __repr__(self) -> str:  # pragma: no cover
        return f"<FishOccurrence species_id={self.species_id} ({self.latitude}, {self.longitude})>"