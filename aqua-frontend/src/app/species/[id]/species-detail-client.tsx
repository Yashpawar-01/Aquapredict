"use client";

import { Suspense, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Thermometer,
  Waves,
  Anchor,
  AlertTriangle,
  MapPin,
  Fish,
  TrendingDown,
  TrendingUp,
  Minus,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { fishSpecies } from "@/data/species";
import { occurrenceData } from "@/data/occurrences";
import { getIUCNColor, getIUCNLabel, getHabitatLabel } from "@/lib/utils";
import { IUCNBadge } from "@/components/IUCNBadge";
import { HabitatBadge } from "@/components/HabitatBadge";
import { apiClient } from "@/lib/api";
import { ApiDataNotice, useApiResource } from "@/lib/api-state";
import { toFishSpecies, toOccurrencePoints } from "@/lib/species";

export default function SpeciesDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-center text-gray-400">
          Loading species profile…
        </div>
      }
    >
      <SpeciesDetailContent />
    </Suspense>
  );
}

function SpeciesDetailContent() {
  const params = useParams();
  const speciesId = parseInt(params.id as string, 10);
  const fallbackSpecies = fishSpecies.find((s) => s.id === speciesId) ?? null;
  const fallbackOccurrences = useMemo(
    () => occurrenceData.filter((occurrence) => occurrence.species_id === speciesId),
    [speciesId],
  );
  const loadSpecies = useCallback(async (signal: AbortSignal) => {
    if (!Number.isInteger(speciesId) || speciesId < 1) {
      throw new Error("The species ID must be a positive integer.");
    }
    const [record, statuses] = await Promise.all([
      apiClient.species.get(speciesId, { signal }),
      apiClient.species.conservation(speciesId, { signal }),
    ]);
    return toFishSpecies(record, fallbackSpecies ?? undefined, statuses[0]);
  }, [fallbackSpecies, speciesId]);
  const loadOccurrences = useCallback(async (signal: AbortSignal) => {
    if (!Number.isInteger(speciesId) || speciesId < 1) {
      throw new Error("The species ID must be a positive integer.");
    }
    const records = await apiClient.species.occurrences(speciesId, 500, { signal });
    return toOccurrencePoints(records);
  }, [speciesId]);
  const speciesResource = useApiResource(
    `species-detail:${speciesId}`,
    fallbackSpecies,
    loadSpecies,
  );
  const occurrenceResource = useApiResource(
    `species-occurrences:${speciesId}`,
    fallbackOccurrences,
    loadOccurrences,
  );
  const species = speciesResource.data;
  const occurrences = occurrenceResource.data;

  if (!species) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-center">
        <Fish className="h-16 w-16 text-gray-600 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">Species Not Found</h1>
        <p className="text-gray-400 mb-6">The requested species profile does not exist.</p>
        <ApiDataNotice
          status={speciesResource.status}
          error={speciesResource.error}
          resource="species"
        />
        <Link href="/explorer" className="inline-flex items-center gap-2 px-4 py-2 bg-ocean-accent/20 text-ocean-accent rounded-lg hover:bg-ocean-accent/30 transition-all">
          <ArrowLeft className="h-4 w-4" />
          Back to Explorer
        </Link>
      </div>
    );
  }

  const trendIcon =
    species.population_trend === "declining" ? TrendingDown :
    species.population_trend === "increasing" ? TrendingUp : Minus;
  const TrendIcon = trendIcon;
  const trendColor =
    species.population_trend === "declining" ? "text-red-400" :
    species.population_trend === "increasing" ? "text-green-400" : "text-gray-400";

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Back link */}
      <Link
        href="/explorer"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-ocean-accent transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explorer
      </Link>
      <div className="mb-4 space-y-1">
        <ApiDataNotice
          status={speciesResource.status}
          error={speciesResource.error}
          resource="species and conservation data"
        />
        <ApiDataNotice
          status={occurrenceResource.status}
          error={occurrenceResource.error}
          resource="occurrences"
        />
        <p className="text-xs text-gray-600">
          Conservation status, population trend, distribution, and other missing backend fields may use sample enrichment.
        </p>
      </div>

      {/* Hero Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card overflow-hidden mb-8"
      >
        <div className="relative h-48 sm:h-64 bg-gradient-to-br from-ocean-deep via-ocean-surface/20 to-ocean-accent/10">
          {species.image_url && (
            <Image
              src={species.image_url}
              alt={species.common_name}
              fill
              unoptimized
              className="object-cover opacity-60"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ocean-deep/90 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex items-end justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white mb-1">{species.common_name}</h1>
                <p className="text-lg text-gray-300 italic">{species.scientific_name}</p>
              </div>
              <IUCNBadge category={species.iucn_category} size="lg" />
            </div>
          </div>
        </div>

        <div className="p-6">
          <p className="text-gray-300 leading-relaxed mb-6">{species.description}</p>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
              <Waves className="h-5 w-5 text-ocean-accent" />
              <div>
                <p className="text-xs text-gray-400">Habitat</p>
                <p className="text-sm font-medium text-white">{getHabitatLabel(species.habitat_type)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
              <Anchor className="h-5 w-5 text-blue-400" />
              <div>
                <p className="text-xs text-gray-400">Depth Range</p>
                <p className="text-sm font-medium text-white">{species.depth_min}–{species.depth_max}m</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
              <Thermometer className="h-5 w-5 text-orange-400" />
              <div>
                <p className="text-xs text-gray-400">Temp Range</p>
                <p className="text-sm font-medium text-white">{species.temp_min}–{species.temp_max}°C</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
              <TrendIcon className={`h-5 w-5 ${trendColor}`} />
              <div>
                <p className="text-xs text-gray-400">Population</p>
                <p className={`text-sm font-medium capitalize ${trendColor}`}>{species.population_trend}</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Taxonomy & Environment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Taxonomy */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4">Taxonomy</h2>
          <dl className="space-y-3">
            <div className="flex justify-between">
              <dt className="text-sm text-gray-400">Class</dt>
              <dd className="text-sm text-white">{species.class_name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm text-gray-400">Order</dt>
              <dd className="text-sm text-white">{species.order_name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm text-gray-400">Family</dt>
              <dd className="text-sm text-white">{species.family}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm text-gray-400">Diet</dt>
              <dd className="text-sm text-white text-right max-w-[60%]">{species.diet}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm text-gray-400">Reproduction</dt>
              <dd className="text-sm text-white text-right max-w-[60%]">{species.reproduction}</dd>
            </div>
          </dl>
        </motion.div>

        {/* Environmental Requirements */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4">Environmental Requirements</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Temperature</span>
                <span className="text-white">{species.temp_min}–{species.temp_max}°C</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-400 to-orange-400 rounded-full"
                  style={{ marginLeft: `${(species.temp_min / 40) * 100}%`, width: `${((species.temp_max - species.temp_min) / 40) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Depth</span>
                <span className="text-white">{species.depth_min}–{species.depth_max}m</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-blue-900 rounded-full"
                  style={{ marginLeft: `${(species.depth_min / 1000) * 100}%`, width: `${Math.max(((species.depth_max - species.depth_min) / 1000) * 100, 5)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Salinity</span>
                <span className="text-white">{species.salinity_min}–{species.salinity_max} PSU</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-teal-400 to-blue-500 rounded-full"
                  style={{ marginLeft: `${(species.salinity_min / 40) * 100}%`, width: `${((species.salinity_max - species.salinity_min) / 40) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Dissolved Oxygen</span>
                <span className="text-white">{species.oxygen_min}–{species.oxygen_max} mg/L</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-400 to-emerald-600 rounded-full"
                  style={{ marginLeft: `${(species.oxygen_min / 12) * 100}%`, width: `${((species.oxygen_max - species.oxygen_min) / 12) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Distribution & Threats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-ocean-accent" />
            Distribution
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">{species.distribution}</p>
          {occurrences.length > 0 && (
            <div className="mt-4 pt-4 border-t border-glass-border">
              <p className="text-xs text-gray-400 mb-2">
                {occurrences.length} verified occurrence records
              </p>
              <div className="flex flex-wrap gap-1">
                {occurrences.slice(0, 8).map((occ) => (
                  <span key={occ.id} className="text-xs px-2 py-0.5 bg-white/5 rounded text-gray-400">
                    {occ.latitude.toFixed(1)}°, {occ.longitude.toFixed(1)}°
                  </span>
                ))}
                {occurrences.length > 8 && (
                  <span className="text-xs px-2 py-0.5 bg-white/5 rounded text-gray-500">
                    +{occurrences.length - 8} more
                  </span>
                )}
              </div>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-400" />
            Threats
          </h2>
          <ul className="space-y-2">
            {species.threats.map((threat) => (
              <li key={threat} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0" />
                {threat}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Conservation Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card p-6"
      >
        <h2 className="text-lg font-semibold text-white mb-4">Conservation Status</h2>
        <div className="flex items-center gap-4 mb-4">
          <div
            className="px-4 py-2 rounded-xl text-lg font-bold"
            style={{
              backgroundColor: `${getIUCNColor(species.iucn_category)}20`,
              color: getIUCNColor(species.iucn_category),
              border: `1px solid ${getIUCNColor(species.iucn_category)}40`,
            }}
          >
            {species.iucn_category}
          </div>
          <div>
            <p className="text-white font-medium">{getIUCNLabel(species.iucn_category)}</p>
            <p className="text-sm text-gray-400">IUCN Red List Assessment</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <HabitatBadge habitat={species.habitat_type} />
          <span className="text-sm text-gray-400">•</span>
          <span className={`text-sm capitalize ${trendColor}`}>{species.population_trend} population trend</span>
        </div>
      </motion.div>
    </div>
  );
}