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
    const apiIds = response.items.map((species) => species.id);
    const pageCount = Math.ceil(response.total / response.page_size);
    for (let page = 2; page <= pageCount; page += 1) {
      try {
        const nextPage = await apiClient.species.list(
          { page, page_size: response.page_size },
          { signal: AbortSignal.timeout(5000) },
        );
        apiIds.push(...nextPage.items.map((species) => species.id));
      } catch (error) {
        console.warn(
          `Could not load species page ${page}; generating routes for available API species.`,
          error,
        );
        break;
      }
    }
    const ids = new Set([...fallbackIds, ...apiIds]);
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
