-- =============================================================================
-- AquaPredict Fish Biodiversity Platform - Database Schema
-- PostgreSQL 14+ with PostGIS 3+
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS postgis;

-- =============================================================================
-- 1. fish_species
-- =============================================================================
CREATE TABLE IF NOT EXISTS fish_species (
    id              SERIAL PRIMARY KEY,
    common_name     VARCHAR(255) NOT NULL,
    scientific_name VARCHAR(255) UNIQUE NOT NULL,
    family          VARCHAR(255),
    order_name      VARCHAR(255),
    class_name      VARCHAR(255),
    habitat_type    VARCHAR(20) CHECK (habitat_type IN
                      ('freshwater', 'marine', 'deep_sea', 'coral_reef', 'migratory', 'polar')),
    image_url       TEXT,
    description     TEXT,
    depth_min       REAL,
    depth_max       REAL,
    temp_min        REAL,
    temp_max        REAL,
    salinity_min    REAL,
    salinity_max    REAL,
    oxygen_min      REAL,
    oxygen_max      REAL,
    diet            TEXT,
    reproduction    TEXT,
    created_at      TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE fish_species IS
    'Master catalog of fish species with taxonomic classification, habitat preferences, and environmental tolerance ranges.';

CREATE INDEX IF NOT EXISTS idx_fish_species_habitat_type ON fish_species (habitat_type);
CREATE INDEX IF NOT EXISTS idx_fish_species_family ON fish_species (family);
CREATE INDEX IF NOT EXISTS idx_fish_species_common_name ON fish_species (common_name);

-- =============================================================================
-- 2. fish_taxonomy
-- =============================================================================
CREATE TABLE IF NOT EXISTS fish_taxonomy (
    id          SERIAL PRIMARY KEY,
    species_id  INTEGER NOT NULL REFERENCES fish_species (id) ON DELETE CASCADE,
    kingdom     VARCHAR(255),
    phylum      VARCHAR(255),
    class_name  VARCHAR(255),
    order_name  VARCHAR(255),
    family      VARCHAR(255),
    genus       VARCHAR(255),
    species     VARCHAR(255),
    author_year VARCHAR(50),
    fishbase_id INTEGER,
    gbif_id     BIGINT,
    created_at  TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE fish_taxonomy IS
    'Full Linnaean taxonomy for each fish species, including external database identifiers (FishBase, GBIF).';

CREATE INDEX IF NOT EXISTS idx_fish_taxonomy_species_id ON fish_taxonomy (species_id);
CREATE INDEX IF NOT EXISTS idx_fish_taxonomy_fishbase_id ON fish_taxonomy (fishbase_id);
CREATE INDEX IF NOT EXISTS idx_fish_taxonomy_gbif_id ON fish_taxonomy (gbif_id);

-- =============================================================================
-- 3. fish_occurrences
-- =============================================================================
CREATE TABLE IF NOT EXISTS fish_occurrences (
    id                     SERIAL PRIMARY KEY,
    species_id             INTEGER NOT NULL REFERENCES fish_species (id) ON DELETE CASCADE,
    latitude               DOUBLE PRECISION NOT NULL,
    longitude              DOUBLE PRECISION NOT NULL,
    geom                   GEOMETRY(Point, 4326),
    event_date             DATE,
    organism_quantity      INTEGER,
    recorded_by            VARCHAR(255),
    source                 VARCHAR(100),
    coordinate_uncertainty REAL,
    created_at             TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE fish_occurrences IS
    'Georeferenced observation records of fish species sightings, sourced from biodiversity datasets (e.g., GBIF, OBIS).';

CREATE INDEX IF NOT EXISTS idx_fish_occurrences_species_id ON fish_occurrences (species_id);
CREATE INDEX IF NOT EXISTS idx_fish_occurrences_event_date ON fish_occurrences (event_date);
CREATE INDEX IF NOT EXISTS idx_fish_occurrences_geom ON fish_occurrences USING GIST (geom);

-- =============================================================================
-- 4. fish_habitat_ranges
-- =============================================================================
CREATE TABLE IF NOT EXISTS fish_habitat_ranges (
    id            SERIAL PRIMARY KEY,
    species_id    INTEGER NOT NULL REFERENCES fish_species (id) ON DELETE CASCADE,
    range_name    VARCHAR(255),
    geom          GEOMETRY(Polygon, 4326),
    habitat_type  VARCHAR(20) CHECK (habitat_type IN
                    ('freshwater', 'marine', 'deep_sea', 'coral_reef', 'migratory', 'polar')),
    quality_score REAL CHECK (quality_score >= 0 AND quality_score <= 1),
    source        VARCHAR(255),
    created_at    TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE fish_habitat_ranges IS
    'Polygonal geographic ranges where each fish species is known to occur, with habitat quality scores.';

CREATE INDEX IF NOT EXISTS idx_fish_habitat_ranges_species_id ON fish_habitat_ranges (species_id);
CREATE INDEX IF NOT EXISTS idx_fish_habitat_ranges_habitat_type ON fish_habitat_ranges (habitat_type);
CREATE INDEX IF NOT EXISTS idx_fish_habitat_ranges_geom ON fish_habitat_ranges USING GIST (geom);

-- =============================================================================
-- 5. aquatic_regions
-- =============================================================================
CREATE TABLE IF NOT EXISTS aquatic_regions (
    id                 SERIAL PRIMARY KEY,
    region_name        VARCHAR(255) NOT NULL,
    region_type        VARCHAR(20) CHECK (region_type IN
                         ('ocean', 'sea', 'gulf', 'bay', 'river', 'lake', 'reef')),
    geom               GEOMETRY(MultiPolygon, 4326),
    area_sq_km         REAL,
    max_depth          REAL,
    avg_salinity       REAL,
    avg_temp           REAL,
    biodiversity_score REAL,
    created_at         TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE aquatic_regions IS
    'Named aquatic regions (oceans, seas, gulfs, bays, rivers, lakes, reefs) with boundary geometries and environmental baselines.';

CREATE INDEX IF NOT EXISTS idx_aquatic_regions_region_type ON aquatic_regions (region_type);
CREATE INDEX IF NOT EXISTS idx_aquatic_regions_geom ON aquatic_regions USING GIST (geom);

-- =============================================================================
-- 6. water_temperature
-- =============================================================================
CREATE TABLE IF NOT EXISTS water_temperature (
    id               SERIAL PRIMARY KEY,
    region_id        INTEGER NOT NULL REFERENCES aquatic_regions (id) ON DELETE CASCADE,
    latitude         DOUBLE PRECISION,
    longitude        DOUBLE PRECISION,
    depth_m          REAL,
    temperature_c    REAL NOT NULL,
    observation_date DATE NOT NULL,
    source           VARCHAR(255),
    created_at       TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE water_temperature IS
    'Water temperature measurements by region, depth, and date, used for thermal habitat modeling.';

CREATE INDEX IF NOT EXISTS idx_water_temperature_region_id ON water_temperature (region_id);
CREATE INDEX IF NOT EXISTS idx_water_temperature_obs_date ON water_temperature (observation_date);

-- =============================================================================
-- 7. ocean_environment
-- =============================================================================
CREATE TABLE IF NOT EXISTS ocean_environment (
    id                SERIAL PRIMARY KEY,
    region_id         INTEGER NOT NULL REFERENCES aquatic_regions (id) ON DELETE CASCADE,
    latitude          DOUBLE PRECISION,
    longitude         DOUBLE PRECISION,
    ph                REAL,
    dissolved_oxygen  REAL,
    salinity          REAL,
    current_speed     REAL,
    current_direction REAL,
    chlorophyll_a     REAL,
    nitrate           REAL,
    phosphate         REAL,
    observation_date  DATE,
    source            VARCHAR(255),
    created_at        TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE ocean_environment IS
    'Marine water chemistry and current measurements (pH, oxygen, salinity, nutrients) per region.';

CREATE INDEX IF NOT EXISTS idx_ocean_environment_region_id ON ocean_environment (region_id);
CREATE INDEX IF NOT EXISTS idx_ocean_environment_obs_date ON ocean_environment (observation_date);

-- =============================================================================
-- 8. freshwater_environment
-- =============================================================================
CREATE TABLE IF NOT EXISTS freshwater_environment (
    id               SERIAL PRIMARY KEY,
    region_id        INTEGER NOT NULL REFERENCES aquatic_regions (id) ON DELETE CASCADE,
    latitude         DOUBLE PRECISION,
    longitude        DOUBLE PRECISION,
    water_temp       REAL,
    dissolved_oxygen REAL,
    ph               REAL,
    conductivity     REAL,
    turbidity        REAL,
    flow_rate        REAL,
    pollution_index  REAL,
    observation_date DATE,
    source           VARCHAR(255),
    created_at       TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE freshwater_environment IS
    'Freshwater quality measurements (temperature, oxygen, pH, conductivity, turbidity, flow, pollution) per river/lake region.';

CREATE INDEX IF NOT EXISTS idx_freshwater_environment_region_id ON freshwater_environment (region_id);
CREATE INDEX IF NOT EXISTS idx_freshwater_environment_obs_date ON freshwater_environment (observation_date);

-- =============================================================================
-- 9. population_observations
-- =============================================================================
CREATE TABLE IF NOT EXISTS population_observations (
    id                  SERIAL PRIMARY KEY,
    species_id          INTEGER NOT NULL REFERENCES fish_species (id) ON DELETE CASCADE,
    region_id           INTEGER NOT NULL REFERENCES aquatic_regions (id) ON DELETE CASCADE,
    year                INTEGER NOT NULL,
    population_estimate BIGINT,
    trend               VARCHAR(20) CHECK (trend IN ('increasing', 'stable', 'declining', 'unknown')),
    confidence          REAL,
    methodology         TEXT,
    source              VARCHAR(255),
    created_at          TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE population_observations IS
    'Time-series population estimates per species and region, with trend direction and survey methodology.';

CREATE INDEX IF NOT EXISTS idx_population_observations_species_id ON population_observations (species_id);
CREATE INDEX IF NOT EXISTS idx_population_observations_region_id ON population_observations (region_id);
CREATE INDEX IF NOT EXISTS idx_population_observations_year ON population_observations (year);

-- =============================================================================
-- 10. conservation_status
-- =============================================================================
CREATE TABLE IF NOT EXISTS conservation_status (
    id                SERIAL PRIMARY KEY,
    species_id        INTEGER NOT NULL REFERENCES fish_species (id) ON DELETE CASCADE,
    iucn_category     VARCHAR(2) NOT NULL CHECK (iucn_category IN
                        ('LC', 'NT', 'VU', 'EN', 'CR', 'EW', 'EX', 'DD')),
    assessment_date   DATE NOT NULL,
    population_trend  VARCHAR(50),
    population_range  TEXT,
    threats           JSONB,
    red_list_criteria TEXT,
    created_at        TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE conservation_status IS
    'IUCN Red List assessments per species: category, assessment date, population trend, and documented threats.';

CREATE INDEX IF NOT EXISTS idx_conservation_status_species_id ON conservation_status (species_id);
CREATE INDEX IF NOT EXISTS idx_conservation_status_iucn_category ON conservation_status (iucn_category);
CREATE INDEX IF NOT EXISTS idx_conservation_status_threats ON conservation_status USING GIN (threats);

-- =============================================================================
-- 11. environmental_threats
-- =============================================================================
CREATE TABLE IF NOT EXISTS environmental_threats (
    id              SERIAL PRIMARY KEY,
    species_id      INTEGER NOT NULL REFERENCES fish_species (id) ON DELETE CASCADE,
    threat_type     VARCHAR(100) NOT NULL,
    severity        VARCHAR(20) CHECK (severity IN ('low', 'moderate', 'high', 'critical')),
    description     TEXT,
    affected_region VARCHAR(255),
    source          VARCHAR(255),
    created_at      TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE environmental_threats IS
    'Documented environmental threats (habitat loss, pollution, overfishing, climate impacts) affecting each species.';

CREATE INDEX IF NOT EXISTS idx_environmental_threats_species_id ON environmental_threats (species_id);
CREATE INDEX IF NOT EXISTS idx_environmental_threats_threat_type ON environmental_threats (threat_type);

-- =============================================================================
-- 12. climate_projections
-- =============================================================================
CREATE TABLE IF NOT EXISTS climate_projections (
    id                         SERIAL PRIMARY KEY,
    species_id                 INTEGER NOT NULL REFERENCES fish_species (id) ON DELETE CASCADE,
    region_id                  INTEGER NOT NULL REFERENCES aquatic_regions (id) ON DELETE CASCADE,
    year                       INTEGER NOT NULL,
    scenario                   VARCHAR(10) NOT NULL CHECK (scenario IN
                                 ('ssp126', 'ssp245', 'ssp370', 'ssp585')),
    temp_change                REAL,
    ph_change                  REAL,
    oxygen_change              REAL,
    habitat_suitability_change REAL,
    confidence_low             REAL,
    confidence_high            REAL,
    model_name                 VARCHAR(255),
    created_at                 TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE climate_projections IS
    'Projected environmental changes per species and region under IPCC SSP climate scenarios.';

CREATE INDEX IF NOT EXISTS idx_climate_projections_species_id ON climate_projections (species_id);
CREATE INDEX IF NOT EXISTS idx_climate_projections_region_id ON climate_projections (region_id);
CREATE INDEX IF NOT EXISTS idx_climate_projections_year ON climate_projections (year);
CREATE INDEX IF NOT EXISTS idx_climate_projections_scenario ON climate_projections (scenario);

-- =============================================================================
-- 13. habitat_predictions
-- =============================================================================
CREATE TABLE IF NOT EXISTS habitat_predictions (
    id                SERIAL PRIMARY KEY,
    species_id        INTEGER NOT NULL REFERENCES fish_species (id) ON DELETE CASCADE,
    latitude          REAL NOT NULL,
    longitude         REAL NOT NULL,
    geom              GEOMETRY(Point, 4326),
    suitability_score REAL NOT NULL CHECK (suitability_score >= 0 AND suitability_score <= 1),
    model_type        VARCHAR(50),
    confidence        REAL,
    prediction_year   INTEGER,
    scenario          VARCHAR(10),
    created_at        TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE habitat_predictions IS
    'ML/model-predicted habitat suitability scores at geographic points for each species under future scenarios.';

CREATE INDEX IF NOT EXISTS idx_habitat_predictions_species_id ON habitat_predictions (species_id);
CREATE INDEX IF NOT EXISTS idx_habitat_predictions_year ON habitat_predictions (prediction_year);
CREATE INDEX IF NOT EXISTS idx_habitat_predictions_geom ON habitat_predictions USING GIST (geom);

-- =============================================================================
-- 14. extinction_risk_predictions
-- =============================================================================
CREATE TABLE IF NOT EXISTS extinction_risk_predictions (
    id                SERIAL PRIMARY KEY,
    species_id        INTEGER NOT NULL REFERENCES fish_species (id) ON DELETE CASCADE,
    risk_score        REAL NOT NULL CHECK (risk_score >= 0 AND risk_score <= 1),
    risk_category     VARCHAR(20) CHECK (risk_category IN
                        ('low', 'moderate', 'high', 'very_high', 'critical')),
    confidence_low    REAL,
    confidence_high   REAL,
    projection_year   INTEGER,
    scenario          VARCHAR(10),
    key_drivers       JSONB,
    model_uncertainty REAL,
    created_at        TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE extinction_risk_predictions IS
    'Predicted extinction risk scores per species with confidence intervals, key drivers, and model uncertainty.';

CREATE INDEX IF NOT EXISTS idx_extinction_risk_species_id ON extinction_risk_predictions (species_id);
CREATE INDEX IF NOT EXISTS idx_extinction_risk_projection_year ON extinction_risk_predictions (projection_year);
CREATE INDEX IF NOT EXISTS idx_extinction_risk_key_drivers ON extinction_risk_predictions USING GIN (key_drivers);

-- =============================================================================
-- 15. conservation_recommendations
-- =============================================================================
CREATE TABLE IF NOT EXISTS conservation_recommendations (
    id                     SERIAL PRIMARY KEY,
    species_id             INTEGER NOT NULL REFERENCES fish_species (id) ON DELETE CASCADE,
    recommendation_type    VARCHAR(100) NOT NULL,
    title                  VARCHAR(255) NOT NULL,
    description            TEXT,
    priority               INTEGER CHECK (priority >= 1 AND priority <= 5),
    urgency                VARCHAR(20),
    environmental_pressure VARCHAR(255),
    expected_outcome       TEXT,
    source                 VARCHAR(255),
    created_at             TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE conservation_recommendations IS
    'Actionable conservation recommendations per species with priority, urgency, and expected outcomes.';

CREATE INDEX IF NOT EXISTS idx_conservation_recommendations_species_id ON conservation_recommendations (species_id);
CREATE INDEX IF NOT EXISTS idx_conservation_recommendations_priority ON conservation_recommendations (priority);

-- =============================================================================
-- 16. data_sources
-- =============================================================================
CREATE TABLE IF NOT EXISTS data_sources (
    id           SERIAL PRIMARY KEY,
    source_name  VARCHAR(255) NOT NULL,
    source_type  VARCHAR(50),
    api_url      TEXT,
    license      VARCHAR(255),
    attribution  TEXT,
    last_synced  TIMESTAMP,
    record_count BIGINT,
    status       VARCHAR(20) CHECK (status IN ('active', 'inactive', 'error')),
    created_at   TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE data_sources IS
    'Registry of external data providers (APIs, datasets) with sync status, licensing, and record counts.';

CREATE INDEX IF NOT EXISTS idx_data_sources_status ON data_sources (status);

-- =============================================================================
-- Views
-- =============================================================================

-- Species summary: species with latest conservation status and occurrence counts
CREATE OR REPLACE VIEW species_summary AS
SELECT
    s.id                  AS species_id,
    s.common_name,
    s.scientific_name,
    s.family,
    s.habitat_type,
    cs.iucn_category,
    cs.assessment_date,
    cs.population_trend,
    COUNT(DISTINCT fo.id) AS occurrence_count
FROM fish_species s
LEFT JOIN conservation_status cs
    ON cs.species_id = s.id
    AND cs.assessment_date = (
        SELECT MAX(cs2.assessment_date)
        FROM conservation_status cs2
        WHERE cs2.species_id = s.id
    )
LEFT JOIN fish_occurrences fo
    ON fo.species_id = s.id
GROUP BY
    s.id, s.common_name, s.scientific_name, s.family, s.habitat_type,
    cs.iucn_category, cs.assessment_date, cs.population_trend;

COMMENT ON VIEW species_summary IS
    'Per-species summary joining the latest IUCN conservation status with total occurrence counts.';

-- Regional biodiversity: species counts per aquatic region
CREATE OR REPLACE VIEW regional_biodiversity AS
SELECT
    r.id                          AS region_id,
    r.region_name,
    r.region_type,
    r.biodiversity_score,
    COUNT(DISTINCT po.species_id) AS species_count,
    SUM(po.population_estimate)   AS total_population_estimate
FROM aquatic_regions r
LEFT JOIN population_observations po
    ON po.region_id = r.id
GROUP BY
    r.id, r.region_name, r.region_type, r.biodiversity_score;

COMMENT ON VIEW regional_biodiversity IS
    'Aggregated biodiversity metrics per aquatic region: distinct species count and total population estimates.';