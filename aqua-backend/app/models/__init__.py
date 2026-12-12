"""ORM model registry - importing this module registers all tables."""
from app.models.climate_projection import ClimateProjection
from app.models.conservation_recommendation import ConservationRecommendation
from app.models.conservation_status import ConservationStatus
from app.models.environment_data import EnvironmentData
from app.models.fish_occurrence import FishOccurrence
from app.models.fish_species import FishSpecies
from app.models.habitat_prediction import HabitatPrediction

__all__ = [
    "FishSpecies",
    "FishOccurrence",
    "ConservationStatus",
    "EnvironmentData",
    "ClimateProjection",
    "HabitatPrediction",
    "ConservationRecommendation",
]