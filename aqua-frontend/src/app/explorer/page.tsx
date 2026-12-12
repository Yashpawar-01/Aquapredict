"use client";

import { useCallback, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Fish, X } from "lucide-react";
import Link from "next/link";
import { fishSpecies } from "@/data/species";
import { IUCNBadge } from "@/components/IUCNBadge";
import { HabitatBadge } from "@/components/HabitatBadge";
import type { HabitatType, IUCNCategory } from "@/lib/types";
import { apiClient } from "@/lib/api";
import { ApiDataNotice, useApiResource } from "@/lib/api-state";
import { toFishSpeciesList } from "@/lib/species";

const habitatOptions: { id: HabitatType | "all"; label: string }[] = [
  { id: "all", label: "All Habitats" },
  { id: "freshwater", label: "Freshwater" },
  { id: "marine", label: "Marine" },
  { id: "deep_sea", label: "Deep Sea" },
  { id: "coral_reef", label: "Coral Reef" },
  { id: "migratory", label: "Migratory" },
  { id: "polar", label: "Polar" },
];

const iucnOptions: { id: IUCNCategory | "all"; label: string }[] = [
  { id: "all", label: "All Status" },
  { id: "LC", label: "Least Concern" },
  { id: "NT", label: "Near Threatened" },
  { id: "VU", label: "Vulnerable" },
  { id: "EN", label: "Endangered" },
  { id: "CR", label: "Critically Endangered" },
  { id: "DD", label: "Data Deficient" },
];

export default function ExplorerPage() {
  const [search, setSearch] = useState("");
  const [habitatFilter, setHabitatFilter] = useState<HabitatType | "all">("all");
  const [iucnFilter, setIucnFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const loadSpecies = useCallback(async (signal: AbortSignal) => {
    const response = await apiClient.species.list(
      {
        page: 1,
        page_size: 100,
        search: search || undefined,
        habitat: habitatFilter === "all" ? undefined : habitatFilter,
      },
      { signal },
    );
    return toFishSpeciesList(response.items);
  }, [habitatFilter, search]);
  const speciesResource = useApiResource(
    `explorer:${search}:${habitatFilter}`,
    fishSpecies,
    loadSpecies,
  );

  const filtered = useMemo(() => {
    return speciesResource.data.filter((s) => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !s.common_name.toLowerCase().includes(q) &&
          !s.scientific_name.toLowerCase().includes(q) &&
          !s.family.toLowerCase().includes(q)
        )
          return false;
      }
      if (habitatFilter !== "all" && s.habitat_type !== habitatFilter) return false;
      if (iucnFilter !== "all" && s.iucn_category !== iucnFilter) return false;
      return true;
    });
  }, [speciesResource.data, search, habitatFilter, iucnFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Species Explorer</h1>
        <p className="text-gray-400">
          Browse comprehensive fish species profiles with taxonomy, habitat requirements, distribution, and conservation status.
        </p>
      </motion.div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, scientific name, or family..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-glass-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-ocean-accent/50 focus:ring-1 focus:ring-ocean-accent/30 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
            showFilters || habitatFilter !== "all" || iucnFilter !== "all"
              ? "border-ocean-accent/50 bg-ocean-accent/10 text-ocean-accent"
              : "border-glass-border bg-white/5 text-gray-300 hover:bg-white/10"
          }`}
        >
          <Filter className="h-4 w-4" />
          Filters
          {(habitatFilter !== "all" || iucnFilter !== "all") && (
            <span className="w-2 h-2 bg-ocean-accent rounded-full" />
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="glass-card p-4 mb-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Habitat Type</p>
              <div className="flex flex-wrap gap-2">
                {habitatOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setHabitatFilter(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      habitatFilter === opt.id
                        ? "bg-ocean-accent/20 text-ocean-accent border border-ocean-accent/30"
                        : "bg-white/5 text-gray-300 border border-transparent hover:bg-white/10"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Conservation Status</p>
              <div className="flex flex-wrap gap-2">
                {iucnOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setIucnFilter(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      iucnFilter === opt.id
                        ? "bg-ocean-accent/20 text-ocean-accent border border-ocean-accent/30"
                        : "bg-white/5 text-gray-300 border border-transparent hover:bg-white/10"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {(habitatFilter !== "all" || iucnFilter !== "all") && (
            <button
              onClick={() => { setHabitatFilter("all"); setIucnFilter("all"); }}
              className="mt-3 text-xs text-gray-400 hover:text-white transition-colors"
            >
              Clear all filters
            </button>
          )}
        </motion.div>
      )}

      {/* Results count */}
      <p className="text-sm text-gray-400 mb-4">
        Showing <span className="text-ocean-accent font-medium">{filtered.length}</span> species
      </p>
      <div className="mb-4">
        <ApiDataNotice
          status={speciesResource.status}
          error={speciesResource.error}
          resource="species"
        />
        <p className="mt-1 text-xs text-gray-600">
          Conservation status, population trend, and distribution use sample enrichment when absent from backend responses.
        </p>
      </div>

      {/* Species Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((species, i) => (
          <motion.div
            key={species.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link
              href={`/species/${species.id}`}
              className="block glass-card glass-card-hover p-5 h-full group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white group-hover:text-ocean-accent transition-colors">
                    {species.common_name}
                  </h3>
                  <p className="text-sm text-gray-400 italic">{species.scientific_name}</p>
                </div>
                <IUCNBadge category={species.iucn_category} />
              </div>

              <div className="flex items-center gap-2 mb-3">
                <HabitatBadge habitat={species.habitat_type} />
                <span className="text-xs text-gray-500">{species.family}</span>
              </div>

              <p className="text-sm text-gray-400 line-clamp-2 mb-3">{species.description}</p>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>
                  Depth: {species.depth_min}–{species.depth_max}m
                </span>
                <span>
                  Temp: {species.temp_min}–{species.temp_max}°C
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-glass-border flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    species.population_trend === "declining"
                      ? "bg-red-400"
                      : species.population_trend === "stable"
                      ? "bg-green-400"
                      : species.population_trend === "increasing"
                      ? "bg-blue-400"
                      : "bg-gray-400"
                  }`}
                />
                <span className="text-xs text-gray-400 capitalize">{species.population_trend} population</span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <Fish className="h-12 w-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No species match your search criteria.</p>
          <button
            onClick={() => { setSearch(""); setHabitatFilter("all"); setIucnFilter("all"); }}
            className="mt-3 text-sm text-ocean-accent hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}