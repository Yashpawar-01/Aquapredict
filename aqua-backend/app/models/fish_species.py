"""FishSpecies ORM model - taxonomic and ecological profile of a fish species."""
import enum
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    DateTime,
    Enum,
    Float,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class HabitatType(str, enum.Enum):
    """Broad aquatic habitat classification used across the platform."""

    FRESHWATER = "freshwater"
    MARINE = "marine"
    DEEP_SEA = "deep_sea"
    CORAL_REEF = "coral_reef"
    MIGRATORY = "migratory"
    POLAR = "polar"


class FishSpecies(Base):
    """A fish species with its taxonomic classification and ecological tolerances."""

    __tablename__ = "fish_species"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    common_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    scientific_name: Mapped[str] = mapped_column(
        String(255), nullable=False, unique=True, index=True
    )
    family: Mapped[Optional[str]] = mapped_column(String(255), index=True)
    order_name: Mapped[Optional[str]] = mapped_column("order", String(255), index=True)
    class_name: Mapped[Optional[str]] = mapped_column("class", String(255))
    habitat_type: Mapped[Optional[HabitatType]] = mapped_column(
        Enum(HabitatType, name="habitat_type", values_callable=lambda e: [m.value for m in e]),
        nullable=True,
    )
    image_url: Mapped[Optional[str]] = mapped_column(String(512))
    description: Mapped[Optional[str]] = mapped_column(Text)

    # Ecological tolerance ranges (used as ML feature bounds)
    depth_min: Mapped[Optional[float]] = mapped_column(Float)
    depth_max: Mapped[Optional[float]] = mapped_column(Float)
    temp_min: Mapped[Optional[float]] = mapped_column(Float)
    temp_max: Mapped[Optional[float]] = mapped_column(Float)
    salinity_min: Mapped[Optional[float]] = mapped_column(Float)
    salinity_max: Mapped[Optional[float]] = mapped_column(Float)
    oxygen_min: Mapped[Optional[float]] = mapped_column(Float)
    oxygen_max: Mapped[Optional[float]] = mapped_column(Float)

    diet: Mapped[Optional[str]] = mapped_column(String(255))
    reproduction: Mapped[Optional[str]] = mapped_column(Text)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    # Relationships
    occurrences = relationship(
        "FishOccurrence", back_populates="species", cascade="all, delete-orphan"
    )
    conservation_statuses = relationship(
        "ConservationStatus", back_populates="species", cascade="all, delete-orphan"
    )
    climate_projections = relationship(
        "ClimateProjection", back_populates="species", cascade="all, delete-orphan"
    )
    habitat_predictions = relationship(
        "HabitatPrediction", back_populates="species", cascade="all, delete-orphan"
    )
    recommendations = relationship(
        "ConservationRecommendation", back_populates="species", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:  # pragma: no cover
        return f"<FishSpecies {self.scientific_name}>"