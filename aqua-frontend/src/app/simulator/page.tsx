"use client";

import { useCallback, useState, type FormEvent } from "react";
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
import { apiClient, type SimulatorResult } from "@/lib/api";
import { ApiDataNotice, useApiResource } from "@/lib/api-state";
import { toFishSpeciesList } from "@/lib/species";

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
  const [region, setRegion] = useState("Global");
  const [year, setYear] = useState("2050");
  const [simulationResults, setSimulationResults] = useState<SimulatorResult[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [simulationError, setSimulationError] = useState<string | null>(null);

  const loadSpecies = useCallback(async (signal: AbortSignal) => {
    const response = await apiClient.species.list(
      { page: 1, page_size: 100 },
      { signal },
    );
    return toFishSpeciesList(response.items);
  }, []);
  const speciesResource = useApiResource("simulator-species", fishSpecies, loadSpecies);
  const activeSpeciesId = speciesResource.status === "live" &&
    speciesResource.data.length > 0 &&
    !speciesResource.data.some((item) => item.id === selectedSpeciesId)
    ? speciesResource.data[0].id
    : selectedSpeciesId;
  const species = speciesResource.data.find((item) => item.id === activeSpeciesId);
  const habitat = getHabitatSuitability(activeSpeciesId);

  const runSimulation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSimulationError(null);
    setSimulationResults([]);
    try {
      const responses = await Promise.all(
        activeScenarios.map((scenario) =>
          apiClient.simulator.run({
            species_id: activeSpeciesId,
            region,
            year: Number(year),
            scenario,
          }),
        ),
      );
      setSimulationResults(responses.map((response) => response.result));
    } catch (error) {
      setSimulationError(error instanceof Error ? error.message : "The simulation request failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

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

      <div className="mb-5">
        <ApiDataNotice
          status={speciesResource.status}
          error={speciesResource.error}
          resource="species"
        />
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        {/* Species Selector */}
        <div className="glass-card p-4">
          <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider">Species</label>
          <select
            value={activeSpeciesId}
            onChange={(e) => {
              setSelectedSpeciesId(Number(e.target.value));
              setSimulationResults([]);
            }}
            className="w-full px-3 py-2 bg-white/5 border border-glass-border rounded-lg text-white text-sm focus:outline-none focus:border-ocean-accent/50"
          >
            {speciesResource.data.map((s) => (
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

      <form onSubmit={runSimulation} className="glass-card p-5 mb-8 flex flex-wrap items-end gap-4">
        <label className="text-xs text-gray-400">
          Region
          <input
            required
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            className="mt-1 block w-52 rounded-lg border border-glass-border bg-white/5 px-3 py-2 text-sm text-white"
          />
        </label>
        <label className="text-xs text-gray-400">
          Projection year
          <input
            type="number"
            min={new Date().getFullYear()}
            max="2100"
            required
            value={year}
            onChange={(event) => setYear(event.target.value)}
            className="mt-1 block w-36 rounded-lg border border-glass-border bg-white/5 px-3 py-2 text-sm text-white"
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting || !species || activeScenarios.length === 0}
          className="rounded-lg bg-ocean-accent px-4 py-2 text-sm font-semibold text-ocean-deep disabled:opacity-50"
        >
          {isSubmitting ? "Running..." : `Run ${activeScenarios.length} scenario(s)`}
        </button>
      </form>

      {simulationError && (
        <p role="alert" className="mb-5 text-sm text-orange-300">
          Live simulation failed: {simulationError} Sample projections are shown below.
        </p>
      )}

      {simulationResults.length > 0 && (
        <div className="glass-card p-6 mb-8">
          <p className="text-xs uppercase tracking-wide text-emerald-400 mb-4">Live backend simulation results</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {simulationResults.map((result) => (
              <div key={result.id} className="rounded-xl bg-white/5 p-4">
                <h3 className="font-semibold text-white">{result.scenario.toUpperCase()} · {result.year}</h3>
                <p className="mt-2 text-xs text-gray-400">{result.region}</p>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex justify-between gap-2"><dt className="text-gray-400">Temperature</dt><dd className="text-white">{result.temp_change ?? "N/A"}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-gray-400">pH change</dt><dd className="text-white">{result.ph_change ?? "N/A"}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-gray-400">Oxygen change</dt><dd className="text-white">{result.oxygen_change ?? "N/A"}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-gray-400">Habitat change</dt><dd className="text-white">{result.habitat_suitability_change ?? "N/A"}</dd></div>
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-gray-500">
            The backend returns results for the selected year only; the charts below use sample climate projections.
          </p>
        </div>
      )}

      {/* Main Climate Chart */}
      <div className={`${simulationResults.length ? "hidden " : ""}glass-card p-6 mb-6`}>
        <h3 className="text-lg font-semibold text-white mb-1">
          Projected {metricLabels[metric]} — Scenario Comparison
        </h3>
        <p className="text-xs text-gray-500 mb-4">Sample CMIP6 projections under selected SSP pathways</p>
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
        <div className={`${simulationResults.length ? "hidden " : ""}glass-card p-6 mb-6`}>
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
      <div className={`${simulationResults.length ? "hidden " : ""}grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`}>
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