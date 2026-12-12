import type {
  ConservationStatusRecord,
  OccurrenceRecord,
  SpeciesRecord,
} from "@/lib/api";
import { fishSpecies } from "@/data/species";
import type {
  FishSpecies,
  IUCNCategory,
  OccurrencePoint,
  PopulationTrend,
} from "@/lib/types";

const iucnCategories: IUCNCategory[] = ["LC", "NT", "VU", "EN", "CR", "EW", "EX", "DD"];
const populationTrends: PopulationTrend[] = ["increasing", "stable", "declining", "unknown"];

function isIucnCategory(value: string): value is IUCNCategory {
  return iucnCategories.includes(value as IUCNCategory);
}

function isPopulationTrend(value: string): value is PopulationTrend {
  return populationTrends.includes(value as PopulationTrend);
}

function threatsFrom(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.flatMap((threat: unknown) => {
    if (typeof threat === "string") return [threat];
    if (typeof threat !== "object" || threat === null) return [];
    if ("name" in threat && typeof threat.name === "string") return [threat.name];
    if ("code" in threat && typeof threat.code === "string") return [threat.code];
    return [];
  });
}

export function toFishSpecies(
  record: SpeciesRecord,
  fallback = fishSpecies.find((species) => species.id === record.id),
  conservation?: ConservationStatusRecord,
): FishSpecies {
  const iucnCategory = conservation?.iucn_category;
  const populationTrend = conservation?.population_trend;
  return {
    id: record.id,
    common_name: record.common_name,
    scientific_name: record.scientific_name,
    family: record.family ?? fallback?.family ?? "Unknown",
    order_name: record.order_name ?? fallback?.order_name ?? "Unknown",
    class_name: record.class_name ?? fallback?.class_name ?? "Unknown",
    habitat_type: record.habitat_type ?? fallback?.habitat_type ?? "marine",
    image_url: record.image_url ?? fallback?.image_url ?? "",
    description: record.description ?? fallback?.description ?? "",
    depth_min: record.depth_min ?? fallback?.depth_min ?? 0,
    depth_max: record.depth_max ?? fallback?.depth_max ?? 0,
    temp_min: record.temp_min ?? fallback?.temp_min ?? 0,
    temp_max: record.temp_max ?? fallback?.temp_max ?? 0,
    salinity_min: record.salinity_min ?? fallback?.salinity_min ?? 0,
    salinity_max: record.salinity_max ?? fallback?.salinity_max ?? 0,
    oxygen_min: record.oxygen_min ?? fallback?.oxygen_min ?? 0,
    oxygen_max: record.oxygen_max ?? fallback?.oxygen_max ?? 0,
    diet: record.diet ?? fallback?.diet ?? "Unknown",
    reproduction: record.reproduction ?? fallback?.reproduction ?? "Unknown",
    iucn_category: iucnCategory && isIucnCategory(iucnCategory)
      ? iucnCategory
      : fallback?.iucn_category ?? "DD",
    population_trend: populationTrend && isPopulationTrend(populationTrend)
      ? populationTrend
      : fallback?.population_trend ?? "unknown",
    distribution: fallback?.distribution ?? "Not provided by the backend.",
    threats: threatsFrom(conservation?.threats) ?? fallback?.threats ?? [],
  };
}

export function toFishSpeciesList(records: SpeciesRecord[]): FishSpecies[] {
  return records.map((record) => toFishSpecies(record));
}

export function toOccurrencePoints(records: OccurrenceRecord[]): OccurrencePoint[] {
  return records.map((record) => ({
    id: record.id,
    species_id: record.species_id,
    latitude: record.latitude,
    longitude: record.longitude,
    event_date: record.event_date ?? "",
    source: record.source ?? "Unknown",
    organism_quantity: record.organism_quantity ?? 0,
  }));
}
