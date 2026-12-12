export interface FishSpecies {
  id: number;
  common_name: string;
  scientific_name: string;
  family: string;
  order_name: string;
  class_name: string;
  habitat_type: HabitatType;
  image_url: string;
  description: string;
  depth_min: number;
  depth_max: number;
  temp_min: number;
  temp_max: number;
  salinity_min: number;
  salinity_max: number;
  oxygen_min: number;
  oxygen_max: number;
  diet: string;
  reproduction: string;
  iucn_category: IUCNCategory;
  population_trend: PopulationTrend;
  distribution: string;
  threats: string[];
}

export type HabitatType =
  | "freshwater"
  | "marine"
  | "deep_sea"
  | "coral_reef"
  | "migratory"
  | "polar";

export type IUCNCategory = "LC" | "NT" | "VU" | "EN" | "CR" | "EW" | "EX" | "DD";

export type PopulationTrend = "increasing" | "stable" | "declining" | "unknown";

export interface OccurrencePoint {
  id: number;
  species_id: number;
  latitude: number;
  longitude: number;
  event_date: string;
  source: string;
  organism_quantity: number;
}

export interface EnvironmentData {
  region_name: string;
  latitude: number;
  longitude: number;
  sea_surface_temp: number;
  dissolved_oxygen: number;
  ph: number;
  salinity: number;
  observation_date: string;
}

export interface ClimateProjection {
  year: number;
  scenario: "ssp126" | "ssp245" | "ssp370" | "ssp585";
  temp_change: number;
  ph_change: number;
  oxygen_change: number;
  habitat_suitability_change: number;
  confidence_low: number;
  confidence_high: number;
}

export interface HabitatPrediction {
  species_id: number;
  latitude: number;
  longitude: number;
  suitability_score: number;
  model_type: string;
  confidence: number;
  prediction_year: number;
  scenario: string;
}

export interface ConservationRecommendation {
  id: number;
  species_id: number;
  recommendation_type: string;
  title: string;
  description: string;
  priority: number;
  urgency: string;
  environmental_pressure: string;
  expected_outcome: string;
}

export interface DashboardStats {
  total_species: number;
  threatened_species: number;
  critically_endangered: number;
  declining_populations: number;
  marine_hotspots: number;
  freshwater_hotspots: number;
  avg_ocean_temp_anomaly: number;
  ocean_ph: number;
  coral_health_index: number;
}