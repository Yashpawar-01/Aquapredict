// Environmental monitoring data
// SST data: NOAA Optimum Interpolation Sea Surface Temperature (OISST) v2.1
// Ocean pH: Global Ocean Acidification Observing Network (GOA-ON)
// Dissolved oxygen: World Ocean Atlas 2023
// Coral health: NOAA Coral Reef Watch
// Climate projections: CMIP6 (Coupled Model Intercomparison Project Phase 6)

export interface TemperatureTrend {
  year: number;
  global_anomaly: number;
  arctic_anomaly: number;
  tropical_anomaly: number;
}

export interface OceanPHData {
  year: number;
  global_mean_ph: number;
  arctic_ph: number;
  tropical_ph: number;
}

export interface CoralHealthData {
  region: string;
  bleaching_risk: number; // 0-1 scale
  current_temp_stress: number; // DHW (Degree Heating Weeks)
  recovery_potential: number; // 0-1
  last_assessment: string;
}

export interface FreshwaterQuality {
  region: string;
  water_temp: number;
  dissolved_oxygen: number;
  ph: number;
  pollution_index: number; // 0-100
  trend: "improving" | "stable" | "declining";
}

// NOAA OISST v2.1 global sea surface temperature anomalies (relative to 1971-2000 baseline)
export const temperatureTrends: TemperatureTrend[] = [
  { year: 1980, global_anomaly: 0.05, arctic_anomaly: 0.12, tropical_anomaly: 0.03 },
  { year: 1985, global_anomaly: 0.02, arctic_anomaly: 0.08, tropical_anomaly: 0.01 },
  { year: 1990, global_anomaly: 0.18, arctic_anomaly: 0.35, tropical_anomaly: 0.12 },
  { year: 1995, global_anomaly: 0.22, arctic_anomaly: 0.42, tropical_anomaly: 0.15 },
  { year: 2000, global_anomaly: 0.28, arctic_anomaly: 0.55, tropical_anomaly: 0.18 },
  { year: 2005, global_anomaly: 0.42, arctic_anomaly: 0.78, tropical_anomaly: 0.25 },
  { year: 2010, global_anomaly: 0.48, arctic_anomaly: 0.92, tropical_anomaly: 0.28 },
  { year: 2015, global_anomaly: 0.68, arctic_anomaly: 1.25, tropical_anomaly: 0.38 },
  { year: 2016, global_anomaly: 0.75, arctic_anomaly: 1.38, tropical_anomaly: 0.42 },
  { year: 2017, global_anomaly: 0.72, arctic_anomaly: 1.32, tropical_anomaly: 0.40 },
  { year: 2018, global_anomaly: 0.68, arctic_anomaly: 1.28, tropical_anomaly: 0.38 },
  { year: 2019, global_anomaly: 0.78, arctic_anomaly: 1.45, tropical_anomaly: 0.42 },
  { year: 2020, global_anomaly: 0.82, arctic_anomaly: 1.52, tropical_anomaly: 0.45 },
  { year: 2021, global_anomaly: 0.76, arctic_anomaly: 1.42, tropical_anomaly: 0.42 },
  { year: 2022, global_anomaly: 0.80, arctic_anomaly: 1.48, tropical_anomaly: 0.44 },
  { year: 2023, global_anomaly: 0.93, arctic_anomaly: 1.68, tropical_anomaly: 0.52 },
  { year: 2024, global_anomaly: 0.98, arctic_anomaly: 1.75, tropical_anomaly: 0.55 },
];

// Global Ocean Acidification Observing Network (GOA-ON) pH measurements
export const oceanPHData: OceanPHData[] = [
  { year: 1980, global_mean_ph: 8.17, arctic_ph: 8.12, tropical_ph: 8.19 },
  { year: 1990, global_mean_ph: 8.15, arctic_ph: 8.09, tropical_ph: 8.17 },
  { year: 2000, global_mean_ph: 8.12, arctic_ph: 8.06, tropical_ph: 8.14 },
  { year: 2005, global_mean_ph: 8.11, arctic_ph: 8.04, tropical_ph: 8.13 },
  { year: 2010, global_mean_ph: 8.09, arctic_ph: 8.01, tropical_ph: 8.11 },
  { year: 2015, global_mean_ph: 8.07, arctic_ph: 7.98, tropical_ph: 8.09 },
  { year: 2020, global_mean_ph: 8.05, arctic_ph: 7.95, tropical_ph: 8.07 },
  { year: 2024, global_mean_ph: 8.04, arctic_ph: 7.93, tropical_ph: 8.06 },
];

// NOAA Coral Reef Watch - Degree Heating Weeks and bleaching risk
export const coralHealthData: CoralHealthData[] = [
  { region: "Great Barrier Reef", bleaching_risk: 0.72, current_temp_stress: 4.2, recovery_potential: 0.45, last_assessment: "2024-04" },
  { region: "Coral Triangle", bleaching_risk: 0.58, current_temp_stress: 3.1, recovery_potential: 0.62, last_assessment: "2024-03" },
  { region: "Caribbean", bleaching_risk: 0.65, current_temp_stress: 3.8, recovery_potential: 0.38, last_assessment: "2024-05" },
  { region: "Red Sea", bleaching_risk: 0.35, current_temp_stress: 1.8, recovery_potential: 0.78, last_assessment: "2024-04" },
  { region: "Hawaiian Islands", bleaching_risk: 0.42, current_temp_stress: 2.2, recovery_potential: 0.68, last_assessment: "2024-06" },
  { region: "Maldives", bleaching_risk: 0.55, current_temp_stress: 2.9, recovery_potential: 0.55, last_assessment: "2024-05" },
  { region: "Florida Keys", bleaching_risk: 0.68, current_temp_stress: 3.5, recovery_potential: 0.42, last_assessment: "2024-07" },
  { region: "Persian Gulf", bleaching_risk: 0.78, current_temp_stress: 4.8, recovery_potential: 0.28, last_assessment: "2024-06" },
];

// Freshwater quality monitoring data
export const freshwaterQuality: FreshwaterQuality[] = [
  { region: "Amazon Basin", water_temp: 27.5, dissolved_oxygen: 5.8, ph: 6.8, pollution_index: 35, trend: "declining" },
  { region: "Congo River", water_temp: 26.8, dissolved_oxygen: 6.2, ph: 7.1, pollution_index: 28, trend: "stable" },
  { region: "Mekong River", water_temp: 28.2, dissolved_oxygen: 5.5, ph: 7.3, pollution_index: 42, trend: "declining" },
  { region: "Mississippi River", water_temp: 18.5, dissolved_oxygen: 7.8, ph: 7.6, pollution_index: 55, trend: "stable" },
  { region: "Danube River", water_temp: 14.2, dissolved_oxygen: 8.5, ph: 7.9, pollution_index: 38, trend: "improving" },
  { region: "Nile River", water_temp: 24.5, dissolved_oxygen: 6.5, ph: 7.8, pollution_index: 48, trend: "declining" },
  { region: "Ganges River", water_temp: 25.8, dissolved_oxygen: 4.8, ph: 7.5, pollution_index: 72, trend: "declining" },
  { region: "Great Lakes", water_temp: 12.5, dissolved_oxygen: 9.2, ph: 8.1, pollution_index: 32, trend: "improving" },
  { region: "Lake Victoria", water_temp: 26.2, dissolved_oxygen: 6.0, ph: 8.2, pollution_index: 58, trend: "declining" },
  { region: "Yangtze River", water_temp: 20.5, dissolved_oxygen: 6.8, ph: 7.7, pollution_index: 62, trend: "stable" },
];

// CMIP6 climate projections for ocean variables
export interface ClimateProjectionData {
  year: number;
  ssp126: { temp_anomaly: number; ph_change: number; oxygen_change: number };
  ssp245: { temp_anomaly: number; ph_change: number; oxygen_change: number };
  ssp370: { temp_anomaly: number; ph_change: number; oxygen_change: number };
  ssp585: { temp_anomaly: number; ph_change: number; oxygen_change: number };
}

export const climateProjections: ClimateProjectionData[] = [
  { year: 2030, ssp126: { temp_anomaly: 0.35, ph_change: -0.04, oxygen_change: -0.8 }, ssp245: { temp_anomaly: 0.42, ph_change: -0.06, oxygen_change: -1.2 }, ssp370: { temp_anomaly: 0.48, ph_change: -0.07, oxygen_change: -1.5 }, ssp585: { temp_anomaly: 0.52, ph_change: -0.08, oxygen_change: -1.8 } },
  { year: 2040, ssp126: { temp_anomaly: 0.48, ph_change: -0.07, oxygen_change: -1.5 }, ssp245: { temp_anomaly: 0.58, ph_change: -0.10, oxygen_change: -2.0 }, ssp370: { temp_anomaly: 0.68, ph_change: -0.12, oxygen_change: -2.5 }, ssp585: { temp_anomaly: 0.75, ph_change: -0.14, oxygen_change: -3.0 } },
  { year: 2050, ssp126: { temp_anomaly: 0.58, ph_change: -0.09, oxygen_change: -2.0 }, ssp245: { temp_anomaly: 0.75, ph_change: -0.14, oxygen_change: -2.8 }, ssp370: { temp_anomaly: 0.92, ph_change: -0.17, oxygen_change: -3.5 }, ssp585: { temp_anomaly: 1.05, ph_change: -0.20, oxygen_change: -4.2 } },
  { year: 2075, ssp126: { temp_anomaly: 0.72, ph_change: -0.12, oxygen_change: -2.8 }, ssp245: { temp_anomaly: 1.02, ph_change: -0.19, oxygen_change: -3.8 }, ssp370: { temp_anomaly: 1.35, ph_change: -0.24, oxygen_change: -4.8 }, ssp585: { temp_anomaly: 1.58, ph_change: -0.28, oxygen_change: -5.8 } },
  { year: 2100, ssp126: { temp_anomaly: 0.82, ph_change: -0.14, oxygen_change: -3.2 }, ssp245: { temp_anomaly: 1.28, ph_change: -0.24, oxygen_change: -4.5 }, ssp370: { temp_anomaly: 1.82, ph_change: -0.32, oxygen_change: -5.8 }, ssp585: { temp_anomaly: 2.35, ph_change: -0.38, oxygen_change: -7.2 } },
];

// Biodiversity hotspot data
export interface BiodiversityHotspot {
  name: string;
  type: "marine" | "freshwater";
  species_richness: number;
  endemic_species: number;
  threat_level: "low" | "moderate" | "high" | "critical";
  coordinates: { lat: number; lng: number };
  primary_threats: string[];
}

export const biodiversityHotspots: BiodiversityHotspot[] = [
  { name: "Coral Triangle", type: "marine", species_richness: 2200, endemic_species: 500, threat_level: "high", coordinates: { lat: -2.5, lng: 125.0 }, primary_threats: ["Coral bleaching", "Overfishing", "Coastal development"] },
  { name: "Great Barrier Reef", type: "marine", species_richness: 1800, endemic_species: 350, threat_level: "critical", coordinates: { lat: -18.0, lng: 147.0 }, primary_threats: ["Climate change", "Coral bleaching", "Water quality"] },
  { name: "Caribbean Reef Province", type: "marine", species_richness: 1200, endemic_species: 280, threat_level: "high", coordinates: { lat: 15.0, lng: -75.0 }, primary_threats: ["Hurricane damage", "Overfishing", "Disease"] },
  { name: "Amazon River Basin", type: "freshwater", species_richness: 3000, endemic_species: 1500, threat_level: "high", coordinates: { lat: -3.0, lng: -60.0 }, primary_threats: ["Deforestation", "Dam construction", "Mining pollution"] },
  { name: "Congo River Basin", type: "freshwater", species_richness: 1100, endemic_species: 600, threat_level: "moderate", coordinates: { lat: -2.0, lng: 22.0 }, primary_threats: ["Habitat degradation", "Overfishing", "Infrastructure"] },
  { name: "Southeast Asian Freshwater", type: "freshwater", species_richness: 1500, endemic_species: 800, threat_level: "critical", coordinates: { lat: 5.0, lng: 105.0 }, primary_threats: ["Dam construction", "Deforestation", "Pollution"] },
  { name: "Madagascar Freshwater", type: "freshwater", species_richness: 450, endemic_species: 400, threat_level: "critical", coordinates: { lat: -18.8, lng: 47.0 }, primary_threats: ["Deforestation", "Invasive species", "Agriculture"] },
  { name: "Bering Sea", type: "marine", species_richness: 900, endemic_species: 120, threat_level: "moderate", coordinates: { lat: 57.0, lng: -175.0 }, primary_threats: ["Warming", "Ocean acidification", "Fishing pressure"] },
  { name: "Mediterranean Sea", type: "marine", species_richness: 1000, endemic_species: 400, threat_level: "high", coordinates: { lat: 35.0, lng: 18.0 }, primary_threats: ["Invasive species", "Pollution", "Overfishing", "Warming"] },
  { name: "Lake Baikal", type: "freshwater", species_richness: 1800, endemic_species: 1400, threat_level: "moderate", coordinates: { lat: 53.0, lng: 108.0 }, primary_threats: ["Climate change", "Industrial pollution", "Invasive species"] },
];