"""ConservationRecommendation ORM model - actionable conservation guidance."""
from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class ConservationRecommendation(Base):
    """A conservation action recommendation for a threatened species.

    ``priority`` is 1 (highest) .. 5 (lowest); ``urgency`` reflects how
    quickly action is needed given current environmental pressure.
    """

    __tablename__ = "conservation_recommendations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    species_id: Mapped[int] = mapped_column(
        ForeignKey("fish_species.id", ondelete="CASCADE"), nullable=False, index=True
    )
    recommendation_type: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text)
    priority: Mapped[Optional[int]] = mapped_column(Integer, index=True)
    urgency: Mapped[Optional[str]] = mapped_column(String(32))
    environmental_pressure: Mapped[Optional[str]] = mapped_column(Text)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    species = relationship("FishSpecies", back_populates="recommendations")

    def __repr__(self) -> str:  # pragma: no cover
        return f"<ConservationRecommendation species_id={self.species_id} {self.title}>"