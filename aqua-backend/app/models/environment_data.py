"""EnvironmentData ORM model - water chemistry/physics observations by region."""
from datetime import date, datetime
from typing import Optional

from sqlalchemy import Date, DateTime, Float, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class EnvironmentData(Base):
    """A marine/freshwater environmental observation for a named region.

    Used as the environmental feature layer for habitat suitability and
    extinction risk models (temperature, oxygen, pH, salinity, currents).
    """

    __tablename__ = "environment_data"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    region_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    latitude: Mapped[float] = mapped_column(nullable=False)
    longitude: Mapped[float] = mapped_column(nullable=False)

    sea_surface_temp: Mapped[Optional[float]] = mapped_column(Float)
    water_temp_depth: Mapped[Optional[float]] = mapped_column(Float)
    dissolved_oxygen: Mapped[Optional[float]] = mapped_column(Float)
    ph: Mapped[Optional[float]] = mapped_column(Float)
    salinity: Mapped[Optional[float]] = mapped_column(Float)
    current_speed: Mapped[Optional[float]] = mapped_column(Float)
    depth: Mapped[Optional[float]] = mapped_column(Float)

    observation_date: Mapped[Optional[date]] = mapped_column(Date, index=True)
    source: Mapped[Optional[str]] = mapped_column(String(255))

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    def __repr__(self) -> str:  # pragma: no cover
        return f"<EnvironmentData {self.region_name} @ {self.observation_date}>"