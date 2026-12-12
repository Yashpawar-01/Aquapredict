import type { HabitatType } from "@/lib/types";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export interface RequestOptions {
  signal?: AbortSignal;
}

export interface SpeciesRecord {
  id: number;
  common_name: string;
  scientific_name: string;
  family: string | null;
  order_name: string | null;
  class_name: string | null;
  habitat_type: HabitatType | null;
  image_url: string | null;
  description: string | null;
  depth_min: number | null;
  depth_max: number | null;
  temp_min: number | null;
  temp_max: number | null;
  salinity_min: number | null;
  salinity_max: number | null;
  oxygen_min: number | null;
  oxygen_max: number | null;
  diet: string | null;
  reproduction: string | null;
  created_at: string;
}

export interface SpeciesListResponse {
  total: number;
  page: number;
  page_size: number;
  items: SpeciesRecord[];
}

export interface OccurrenceRecord {
  id: number;
  species_id: number;
  latitude: number;
  longitude: number;
  event_date: string | null;
  organism_quantity: number | null;
  recorded_by: string | null;
  source: string | null;
  created_at: string;
}

export interface OccurrenceListResponse {
  total: number;
  page: number;
  page_size: number;
  items: OccurrenceRecord[];
}

export interface HeatmapPoint {
  latitude: number;
  longitude: number;
  count: number;
  total_quantity: number | null;
}

export interface HeatmapResponse {
  species_id: number | null;
  cell_size_deg: number;
  total_points: number;
  points: HeatmapPoint[];
}

export interface ConservationStatusRecord {
  id: number;
  species_id: number;
  iucn_category: string;
  assessment_date: string | null;
  population_trend: string | null;
  population_range: string | null;
  threats: unknown;
  created_at: string;
}

export interface EnvironmentRecord {
  id: number;
  region_name: string;
  latitude: number;
  longitude: number;
  sea_surface_temp: number | null;
  water_temp_depth: number | null;
  dissolved_oxygen: number | null;
  ph: number | null;
  salinity: number | null;
  current_speed: number | null;
  depth: number | null;
  observation_date: string | null;
  source: string | null;
}

export interface HabitatPredictionRequest {
  species_id: number;
  latitude: number;
  longitude: number;
  prediction_year?: number | null;
  scenario?: string | null;
  model_type?: string;
}

export interface HabitatPredictionRecord {
  id: number;
  species_id: number;
  latitude: number;
  longitude: number;
  suitability_score: number;
  model_type: string | null;
  confidence: number | null;
  prediction_year: number | null;
  scenario: string | null;
  created_at: string;
}

export interface HabitatPredictionListResponse {
  total: number;
  items: HabitatPredictionRecord[];
}

export interface ExtinctionRiskRequest {
  species_id: number;
  projection_year?: number | null;
  scenario?: string | null;
}

export interface ExtinctionRiskRecord {
  species_id: number;
  risk_score: number;
  risk_category: string;
  confidence_interval: [number, number];
  drivers: Record<string, number>;
  projection_year: number | null;
  scenario: string | null;
  computed_at: string;
}

export interface SimulatorRunRequest {
  species_id: number;
  region: string;
  year: number;
  scenario: "ssp126" | "ssp245" | "ssp370" | "ssp585";
}

export interface SimulatorResult {
  id: number;
  species_id: number;
  region: string;
  year: number;
  scenario: string;
  temp_change: number | null;
  ph_change: number | null;
  oxygen_change: number | null;
  habitat_suitability_change: number | null;
  confidence_low: number | null;
  confidence_high: number | null;
  created_at: string;
}

export interface SimulatorRunResponse {
  status: string;
  result: SimulatorResult;
}

export interface ConservationRecommendationRecord {
  id: number;
  species_id: number;
  recommendation_type: string;
  title: string;
  description: string | null;
  priority: number | null;
  urgency: string | null;
  environmental_pressure: string | null;
  created_at: string;
}

export interface ThreatSummary {
  name: string;
  code: string | null;
  count: number;
  scopes: Record<string, number>;
}

export interface ThreatsResponse {
  total_assessments: number;
  unique_threats: number;
  threats: ThreatSummary[];
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getErrorMessage(payload: unknown): string {
  if (typeof payload === "string" && payload.trim()) {
    return payload;
  }

  if (typeof payload === "object" && payload !== null && "detail" in payload) {
    const detail = payload.detail;
    if (typeof detail === "string") {
      return detail;
    }
    if (Array.isArray(detail)) {
      return detail
        .map((item) => {
          if (typeof item === "object" && item !== null && "msg" in item) {
            return String(item.msg);
          }
          return String(item);
        })
        .join("; ");
    }
  }

  return "The backend returned an unexpected error.";
}

async function requestJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      `Could not reach the AquaPredict API at ${API_BASE_URL}.`,
    );
  }

  const body = await response.text();
  let payload: unknown;
  if (body) {
    try {
      payload = JSON.parse(body);
    } catch {
      if (response.ok) {
        throw new ApiError(
          `The AquaPredict API returned invalid JSON for ${path}.`,
          response.status,
        );
      }
      payload = body;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      `${response.status} ${response.statusText}: ${getErrorMessage(payload)}`,
      response.status,
    );
  }
  if (payload === undefined) {
    throw new ApiError(
      `The AquaPredict API returned an empty response for ${path}.`,
      response.status,
    );
  }

  return payload as T;
}

function withQuery(
  path: string,
  params: object,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (
      (typeof value === "string" && value !== "") ||
      typeof value === "number"
    ) {
      query.set(key, String(value));
    }
  }
  const suffix = query.toString();
  return suffix ? `${path}?${suffix}` : path;
}

function jsonBody(method: "POST", body: unknown, signal?: AbortSignal): RequestInit {
  return { method, body: JSON.stringify(body), signal };
}

export const apiClient = {
  health(options?: RequestOptions): Promise<HealthResponse> {
    return requestJson("/health", { signal: options?.signal });
  },

  species: {
    list(
      params: {
        page?: number;
        page_size?: number;
        habitat?: HabitatType;
        search?: string;
        family?: string;
      } = {},
      options?: RequestOptions,
    ): Promise<SpeciesListResponse> {
      return requestJson(
        withQuery("/api/v1/species", params),
        { signal: options?.signal },
      );
    },
    get(id: number, options?: RequestOptions): Promise<SpeciesRecord> {
      return requestJson(`/api/v1/species/${id}`, { signal: options?.signal });
    },
    occurrences(
      id: number,
      limit = 500,
      options?: RequestOptions,
    ): Promise<OccurrenceRecord[]> {
      return requestJson(
        withQuery(`/api/v1/species/${id}/occurrences`, { limit }),
        { signal: options?.signal },
      );
    },
    conservation(
      id: number,
      options?: RequestOptions,
    ): Promise<ConservationStatusRecord[]> {
      return requestJson(`/api/v1/species/${id}/conservation`, {
        signal: options?.signal,
      });
    },
  },

  environment: {
    temperature(
      params: { region?: string; limit?: number } = {},
      options?: RequestOptions,
    ): Promise<EnvironmentRecord[]> {
      return requestJson(
        withQuery("/api/v1/environment/temperature", params),
        { signal: options?.signal },
      );
    },
    acidification(
      params: { region?: string; limit?: number } = {},
      options?: RequestOptions,
    ): Promise<EnvironmentRecord[]> {
      return requestJson(
        withQuery("/api/v1/environment/acidification", params),
        { signal: options?.signal },
      );
    },
    oxygen(
      params: { region?: string; limit?: number } = {},
      options?: RequestOptions,
    ): Promise<EnvironmentRecord[]> {
      return requestJson(
        withQuery("/api/v1/environment/oxygen", params),
        { signal: options?.signal },
      );
    },
    region(
      name: string,
      limit = 500,
      options?: RequestOptions,
    ): Promise<EnvironmentRecord[]> {
      return requestJson(
        withQuery(`/api/v1/environment/region/${encodeURIComponent(name)}`, {
          limit,
        }),
        { signal: options?.signal },
      );
    },
  },

  occurrences: {
    list(
      params: {
        page?: number;
        page_size?: number;
        species_id?: number;
        min_lon?: number;
        min_lat?: number;
        max_lon?: number;
        max_lat?: number;
        source?: string;
      } = {},
      options?: RequestOptions,
    ): Promise<OccurrenceListResponse> {
      return requestJson(
        withQuery("/api/v1/occurrences", params),
        { signal: options?.signal },
      );
    },
    heatmap(
      params: { species_id?: number; cell_size?: number } = {},
      options?: RequestOptions,
    ): Promise<HeatmapResponse> {
      return requestJson(
        withQuery("/api/v1/occurrences/heatmap", params),
        { signal: options?.signal },
      );
    },
  },

  predictions: {
    predictHabitat(
      payload: HabitatPredictionRequest,
      options?: RequestOptions,
    ): Promise<HabitatPredictionRecord> {
      return requestJson(
        "/api/v1/predictions/habitat",
        jsonBody("POST", payload, options?.signal),
      );
    },
    habitat(
      speciesId: number,
      params: { year?: number; scenario?: string } = {},
      options?: RequestOptions,
    ): Promise<HabitatPredictionListResponse> {
      return requestJson(
        withQuery(`/api/v1/predictions/habitat/${speciesId}`, params),
        { signal: options?.signal },
      );
    },
    predictExtinctionRisk(
      payload: ExtinctionRiskRequest,
      options?: RequestOptions,
    ): Promise<ExtinctionRiskRecord> {
      return requestJson(
        "/api/v1/predictions/extinction-risk",
        jsonBody("POST", payload, options?.signal),
      );
    },
    extinctionRisk(
      speciesId: number,
      options?: RequestOptions,
    ): Promise<ExtinctionRiskRecord[]> {
      return requestJson(`/api/v1/predictions/extinction-risk/${speciesId}`, {
        signal: options?.signal,
      });
    },
  },

  simulator: {
    run(
      payload: SimulatorRunRequest,
      options?: RequestOptions,
    ): Promise<SimulatorRunResponse> {
      return requestJson(
        "/api/v1/simulator/run",
        jsonBody("POST", payload, options?.signal),
      );
    },
    result(id: number, options?: RequestOptions): Promise<SimulatorResult> {
      return requestJson(`/api/v1/simulator/results/${id}`, {
        signal: options?.signal,
      });
    },
  },

  conservation: {
    recommendations(
      speciesId: number,
      priority?: number,
      options?: RequestOptions,
    ): Promise<ConservationRecommendationRecord[]> {
      return requestJson(
        withQuery(`/api/v1/conservation/recommendations/${speciesId}`, {
          priority,
        }),
        { signal: options?.signal },
      );
    },
    threats(
      params: { category?: string; limit?: number } = {},
      options?: RequestOptions,
    ): Promise<ThreatsResponse> {
      return requestJson(
        withQuery("/api/v1/conservation/threats", params),
        { signal: options?.signal },
      );
    },
  },
};
