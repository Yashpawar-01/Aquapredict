"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Waves, Thermometer, Droplets, Wind } from "lucide-react";
import { fishSpecies } from "@/data/species";
import { climateProjections } from "@/data/environment";
import { getHabitatSuitability } from "@/data/predictions";

const tooltipStyle = {
  backgroundColor: "rgba(13, 31, 60, 0.95)",
  border: "1px solid rgba(56, 189, 248, 0.2)",
  borderRadius: "8px",
  color: "#e8f4f8",
};

type Scenario = "ssp126" | "ssp245" | "ssp370" | "ssp585";

const scenarios: { id: Scenario; label: string; color: string; description: string }[] = [
  { id: "ssp126", label: "SSP1-2.6", color: "#10b981", description: "Sustainable pathway - strong climate action" },
  { id: "ssp245", label: "SSP2-4.5", color: "#f59e0b", description: "Middle of the road - moderate action" },
  { id: "ssp370", label: "SSP3-7.0", color: "#f97316", description: "Regional rivalry - fragmented world" },
  { id: "ssp585", label: "SSP5-8.5", color: "#ef4444", description: "Fossil-fueled development - very high warming" },
];

export default function SimulatorPage() {
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<number>(1);
  const [activeScenarios, setActiveScenarios] = useState<Scenario[]>(["ssp126", "ssp585"]);
  const [metric, setMetric] = useState<"temp_anomaly" | "ph_change" | "oxygen_change">("temp_anomaly");

  const species = fishSpecies.find((s) => s.id === selectedSpeciesId);
  const habitat = getHabitatSuitability(selectedSpeciesId);

  const toggleScenario = (s: Scenario) => {
    setActiveScenarios((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  // Build chart data for all scenarios
  const chartData = climateProjections.map((p) => {
    const row: Record<string, number | string> = { year: p.year };
    scenarios.forEach((sc) => {
      row[`${sc.id}_temp`] = p[sc.id].temp_anomaly;
      row[`${sc.id}_ph`] = p[sc.id].ph_change;
      row[`${sc.id}_oxygen`] = p[sc.id].oxygen_change;
    });
    return row;
  });

  const metricLabels: Record<string, string> = {
    temp_anomaly: "Temperature Anomaly (°C)",
    ph_change: "pH Change",
    oxygen_change: "Dissolved Oxygen Change (mg/L)",
  };

  const metricKeyMap: Record<string, string> = {
    temp_anomaly: "temp",
    ph_change: "ph",
    oxygen_change: "oxygen",
  };

  // Habitat suitability under each scenario
  const suitabilityByScenario = scenarios.map((sc) => {
    const baseSuit = habitat?.current_suitability ?? 0.7;
    const data = climateProjections.map((p) => {
      const s = p[sc.id];
      const tempStress = Math.max(0, s.temp_anomaly - (species ? (species.temp_max - species.temp_min) * 0.1 : 2));
      const oxygenStress = Math.max(0, -s.oxygen_change * 0.05);
      const phStress = Math.max(0, -s.ph_change * 2);
      const totalStress = tempStress * 0.4 + oxygenStress * 0.3 + phStress * 0.3;
      return {
        year: p.year,
        suitability: Math.round(Math.max(0, Math.min(1, baseSuit - totalStress)) * 100),
      };
    });
    return { ...sc, data };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Waves className="h-8 w-8 text-ocean-turquoise" />
          Future Ocean Simulator
        </h1>
        <p className="text-gray-400">
          Visualize climate change impacts on fish habitats under CMIP6 Shared Socioeconomic Pathways (SSPs) for 2030–2100. Compare scenarios to understand best and worst outcomes.
        </p>
      </motion.div>

      {/* Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        {/* Species Selector */}
        <div className="glass-card p-4">
          <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider">Species</label>
          <select
            value={selectedSpeciesId}
            onChange={(e) => setSelectedSpeciesId(Number(e.target.value))}
            className="w-full px-3 py-2 bg-white/5 border border-glass-border rounded-lg text-white text-sm focus:outline-none focus:border-ocean-accent/50"
          >
            {fishSpecies.map((s) => (
              <option key={s.id} value={s.id} className="bg-ocean-deep">
                {s.common_name}
              </option>
            ))}
          </select>
        </div>

        {/* Metric Selector */}
        <div className="glass-card p-4">
          <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider">Environmental Metric</label>
          <div className="flex gap-2">
            {([
              { id: "temp_anomaly", icon: Thermometer, label: "Temp" },
              { id: "ph_change", icon: Droplets, label: "pH" },
              { id: "oxygen_change", icon: Wind, label: "O₂" },
            ] as const).map((m) => (
              <button
                key={m.id}
                onClick={() => setMetric(m.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  metric === m.id
                    ? "bg-ocean-accent/20 text-ocean-accent border border-ocean-accent/30"
                    : "bg-white/5 text-gray-300 border border-transparent hover:bg-white/10"
                }`}
              >
                <m.icon className="h-3.5 w-3.5" />
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scenario Toggles */}
        <div className="glass-card p-4">
          <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider">Scenarios</label>
          <div className="flex flex-wrap gap-2">
            {scenarios.map((sc) => (
              <button
                key={sc.id}
                onClick={() => toggleScenario(sc.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  activeScenarios.includes(sc.id)
                    ? "border-opacity-50"
                    : "border-transparent opacity-50"
                }`}
                style={{
                  backgroundColor: activeScenarios.includes(sc.id) ? `${sc.color}20` : "rgba(255,255,255,0.05)",
                  color: activeScenarios.includes(sc.id) ? sc.color : "#9ca3af",
                  borderColor: activeScenarios.includes(sc.id) ? `${sc.color}50` : "transparent",
                }}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Climate Chart */}
      <div className="glass-card p-6 mb-6">
        <h3 className="text-lg font-semibold text-white mb-1">
          Projected {metricLabels[metric]} — Scenario Comparison
        </h3>
        <p className="text-xs text-gray-500 mb-4">CMIP6 multi-model projections under selected SSP pathways</p>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "12px", color: "#9ca3af" }} />
            {scenarios
              .filter((sc) => activeScenarios.includes(sc.id))
              .map((sc) => (
                <Line
                  key={sc.id}
                  type="monotone"
                  dataKey={`${sc.id}_${metricKeyMap[metric]}`}
                  stroke={sc.color}
                  strokeWidth={2}
                  name={sc.label}
                  dot={{ r: 4 }}
                />
              ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Habitat Suitability Under Scenarios */}
      {species && (
        <div className="glass-card p-6 mb-6">
          <h3 className="text-lg font-semibold text-white mb-1">
            Habitat Suitability Projection — {species.common_name}
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Modeled suitability decline under each emissions pathway (current: {Math.round((habitat?.current_suitability ?? 0.7) * 100)}%)
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={suitabilityByScenario[0].data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} domain={[0, 100]} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, ""]} />
              <Legend wrapperStyle={{ fontSize: "12px", color: "#9ca3af" }} />
              {suitabilityByScenario
                .filter((sc) => activeScenarios.includes(sc.id))
                .map((sc) => (
                  <Area
                    key={sc.id}
                    type="monotone"
                    dataKey="suitability"
                    stroke={sc.color}
                    fill={`${sc.color}10`}
                    strokeWidth={2}
                    name={sc.label}
                  />
                ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Scenario Impact Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {scenarios.map((sc) => {
          const finalProjection = climateProjections[climateProjections.length - 1][sc.id];
          return (
            <div key={sc.id} className="glass-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: sc.color }} />
                <span className="text-sm font-semibold text-white">{sc.label}</span>
              </div>
              <p className="text-xs text-gray-400 mb-3">{sc.description}</p>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400">Temp +{finalProjection.temp_anomaly}°C</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">pH {finalProjection.ph_change}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">O₂ {finalProjection.oxygen_change} mg/L</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">By 2100</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}