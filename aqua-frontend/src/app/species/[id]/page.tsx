import { apiClient } from "@/lib/api";
import { fishSpecies } from "@/data/species";
import SpeciesDetailClient from "./species-detail-client";

export async function generateStaticParams() {
  const fallbackIds = fishSpecies.map((species) => species.id);
  try {
    const response = await apiClient.species.list(
      { page: 1, page_size: 100 },
      { signal: AbortSignal.timeout(5000) },
    );
    const ids = new Set([...fallbackIds, ...response.items.map((species) => species.id)]);
    return Array.from(ids, (id) => ({ id: String(id) }));
  } catch (error) {
    console.warn(
      "Could not load API species for static detail routes; using sample species.",
      error,
    );
    return fallbackIds.map((id) => ({ id: String(id) }));
  }
}

export default function SpeciesDetailPage() {
  return <SpeciesDetailClient />;
}
