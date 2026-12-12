"""HabitatPrediction ORM model - modelled habitat suitability per location."""
from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Float

from app.database import Base


class HabitatPrediction(Base):
    """A stored habitat suitability prediction for a species at a location.

    ``suitability_score`` is in [0, 1]: probability that environmental
    conditions at (latitude, longitude) support a viable population.
    """

    __tablename__ = "habitat_predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    species_id: Mapped[int] = mapped_column(
        ForeignKey("fish_species.id", ondelete="CASCADE"), nullable=False, index=True
    )
    latitude: Mapped[float] = mapped_column(nullable=False)
    longitude: Mapped[float] = mapped_column(nullable=False)
    suitability_score: Mapped[float] = mapped_column(Float, nullable=False)
    model_type: Mapped[Optional[str]] = mapped_column(String(64))
    confidence: Mapped[Optional[float]] = mapped_column(Float)
    prediction_year: Mapped[Optional[int]] = mapped_column(Integer, index=True)
    scenario: Mapped[Optional[str]] = mapped_column(String(8))

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    species = relationship("FishSpecies", back_populates="habitat_predictions")

    def __repr__(self) -> str:  # pragma: no cover
        return (
            f"<HabitatPrediction species_id={self.species_id} "
            f"score={self.suitability_score:.2f}>"
        )