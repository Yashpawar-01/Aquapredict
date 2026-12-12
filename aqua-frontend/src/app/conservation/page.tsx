"use client";

import { useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Shield, AlertTriangle, Target, Clock, CheckCircle } from "lucide-react";
import { fishSpecies } from "@/data/species";
import { getConservationActions, type ConservationAction } from "@/data/predictions";
import { IUCNBadge } from "@/components/IUCNBadge";
import { apiClient } from "@/lib/api";
import { ApiDataNotice, useApiResource } from "@/lib/api-state";
import { toFishSpeciesList } from "@/lib/species";

const urgencyStyles: Record<string, { bg: string; text: string; label: string }> = {
  immediate: { bg: "bg-red-500/20", text: "text-red-400", label: "Immediate" },
  high: { bg: "bg-orange-500/20", text: "text-orange-400", label: "High" },
  medium: { bg: "bg-yellow-500/20", text: "text-yellow-400", label: "Medium" },
  long_term: { bg: "bg-blue-500/20", text: "text-blue-400", label: "Long-term" },
};

const typeIcons: Record<string, string> = {
  fishery_management: "🎣",
  habitat_restoration: "🪸",
  river_restoration: "🏞️",
  pollution_reduction: "🧪",
  protected_area: "🛡️",
  climate_adaptation: "🌡️",
  bycatch_reduction: "🐟",
  migration_corridor: "🦈",
  invasive_control: "🦁",
};

export default function ConservationPage() {
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<number>(1);
  const loadSpecies = useCallback(async (signal: AbortSignal) => {
    const response = await apiClient.species.list(
      { page: 1, page_size: 100 },
      { signal },
    );
    return toFishSpeciesList(response.items);
  }, []);
  const speciesResource = useApiResource("conservation-species", fishSpecies, loadSpecies);
  const activeSpeciesId = speciesResource.status === "live" &&
    speciesResource.data.length > 0 &&
    !speciesResource.data.some((item) => item.id === selectedSpeciesId)
    ? speciesResource.data[0].id
    : selectedSpeciesId;
  const loadRecommendations = useCallback(async (signal: AbortSignal) => {
    const records = await apiClient.conservation.recommendations(
      activeSpeciesId,
      undefined,
      { signal },
    );
    return records.map((record): ConservationAction => ({
      type: record.recommendation_type,
      title: record.title,
      description: record.description ?? "",
      priority: record.priority ?? 3,
      urgency: record.urgency === "immediate" || record.urgency === "high" ||
        record.urgency === "medium" || record.urgency === "long_term"
        ? record.urgency
        : "medium",
      addresses: record.environmental_pressure ? [record.environmental_pressure] : [],
      expected_outcome: "",
      scientific_basis: "",
    }));
  }, [activeSpeciesId]);
  const fallbackActions = useMemo(
    () => getConservationActions(activeSpeciesId),
    [activeSpeciesId],
  );
  const recommendationsResource = useApiResource(
    `conservation-recommendations:${activeSpeciesId}`,
    fallbackActions,
    loadRecommendations,
  );
  const species = speciesResource.data.find((item) => item.id === activeSpeciesId);
  const actions = recommendationsResource.data;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Shield className="h-8 w-8 text-emerald-400" />
          Conservation Actions
        </h1>
        <p className="text-gray-400">
          AI-generated, species-specific conservation recommendations based on environmental threats, population data, and habitat requirements.
        </p>
      </motion.div>
      <div className="mb-5 space-y-1">
        <ApiDataNotice status={speciesResource.status} error={speciesResource.error} resource="species" />
        <ApiDataNotice
          status={recommendationsResource.status}
          error={recommendationsResource.error}
          resource="conservation recommendations"
        />
        <p className="text-xs text-gray-600">
          The backend does not currently return expected-outcome or scientific-basis fields for recommendations.
        </p>
      </div>

      {/* Species Selector */}
      <div className="mb-8">
        <label className="block text-sm text-gray-400 mb-2">Select Species</label>
        <select
          value={activeSpeciesId}
          onChange={(e) => setSelectedSpeciesId(Number(e.target.value))}
          className="w-full sm:w-80 px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl text-white focus:outline-none focus:border-ocean-accent/50 transition-all"
        >
          {speciesResource.data.map((s) => (
            <option key={s.id} value={s.id} className="bg-ocean-deep">
              {s.common_name} ({s.iucn_category})
            </option>
          ))}
        </select>
      </div>

      {species && (
        <motion.div key={activeSpeciesId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Species Summary */}
          <div className="glass-card p-5 flex flex-wrap items-center gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white">{species.common_name}</h2>
              <p className="text-sm text-gray-400 italic">{species.scientific_name}</p>
            </div>
            <IUCNBadge category={species.iucn_category} size="md" showLabel />
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <AlertTriangle className="h-4 w-4 text-orange-400" />
              {species.threats.length} threats identified
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Target className="h-4 w-4 text-emerald-400" />
              {actions.length} recommended actions
            </div>
          </div>

          {/* Action Cards */}
          <div className="space-y-4">
            {actions.map((action, i) => {
              const urgency = urgencyStyles[action.urgency] || urgencyStyles.medium;
              return (
                <motion.div
                  key={`${action.type}-${i}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-6"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{typeIcons[action.type] || "🌊"}</span>
                      <div>
                        <h3 className="text-lg font-semibold text-white">{action.title}</h3>
                        <p className="text-xs text-gray-500 capitalize">{action.type.replace(/_/g, " ")}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${urgency.bg} ${urgency.text}`}>
                        <Clock className="h-3 w-3 inline mr-1" />
                        {urgency.label}
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs bg-white/5 text-gray-400">
                        P{action.priority}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-300 leading-relaxed mb-4">{action.description}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {action.addresses.length > 0 && (
                      <div className="p-3 bg-white/5 rounded-xl">
                        <p className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                          <Target className="h-3 w-3" /> Addresses
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {action.addresses.map((a) => (
                            <span key={a} className="text-xs px-2 py-0.5 bg-ocean-accent/10 text-ocean-accent rounded">
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {action.expected_outcome && (
                      <div className="p-3 bg-white/5 rounded-xl">
                        <p className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                          <CheckCircle className="h-3 w-3 text-emerald-400" /> Expected Outcome
                        </p>
                        <p className="text-xs text-gray-300">{action.expected_outcome}</p>
                      </div>
                    )}
                  </div>

                  {action.scientific_basis && (
                    <div className="mt-3 pt-3 border-t border-glass-border">
                      <p className="text-xs text-gray-500">
                        <span className="text-gray-400 font-medium">Scientific Basis:</span> {action.scientific_basis}
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {actions.length === 0 && (
            <div className="text-center py-16 glass-card">
              <Shield className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No specific conservation actions generated for this species.</p>
              <p className="text-sm text-gray-500 mt-1">This species may have lower threat levels or data gaps.</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}