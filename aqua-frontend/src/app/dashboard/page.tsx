"use client";

import { useCallback } from "react";
import { motion } from "framer-motion";
import {
  Fish,
  AlertTriangle,
  TrendingDown,
  Globe,
  Thermometer,
  Droplets,
  Waves,
  Shield,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { StatCard } from "@/components/StatCard";
import { fishSpecies } from "@/data/species";
import { temperatureTrends, oceanPHData, coralHealthData, biodiversityHotspots } from "@/data/environment";
import { apiClient, type EnvironmentRecord } from "@/lib/api";
import { ApiDataNotice, useApiResource } from "@/lib/api-state";
import { toFishSpeciesList } from "@/lib/species";

const emptyEnvironmentRecords: EnvironmentRecord[] = [];

export default function DashboardPage() {
  const loadSpecies = useCallback(async (signal: AbortSignal) => {
    const response = await apiClient.species.list(
      { page: 1, page_size: 100 },
      { signal },
    );
    return toFishSpeciesList(response.items);
  }, []);
  const loadTemperature = useCallback(async (signal: AbortSignal) => {
    const rows = await apiClient.environment.temperature(
      { limit: 200 },
      { signal },
    );
    if (!rows.length) throw new Error("No temperature observations are available yet.");
    return rows;
  }, []);
  const loadAcidification = useCallback(async (signal: AbortSignal) => {
    const rows = await apiClient.environment.acidification(
      { limit: 200 },
      { signal },
    );
    if (!rows.length) throw new Error("No pH observations are available yet.");
    return rows;
  }, []);
  const speciesResource = useApiResource("dashboard-species", fishSpecies, loadSpecies);
  const temperatureResource = useApiResource(
    "dashboard-temperature",
    emptyEnvironmentRecords,
    loadTemperature,
  );
  const acidificationResource = useApiResource(
    "dashboard-acidification",
    emptyEnvironmentRecords,
    loadAcidification,
  );
  const species = speciesResource.data;
  const totalSpecies = species.length;
  const threatened = species.filter((s) => ["VU", "EN", "CR"].includes(s.iucn_category)).length;
  const criticallyEndangered = species.filter((s) => s.iucn_category === "CR").length;
  const declining = species.filter((s) => s.population_trend === "declining").length;

  // IUCN distribution for pie chart
  const iucnDistribution = [
    { name: "Least Concern", value: species.filter((s) => s.iucn_category === "LC").length, color: "#10b981" },
    { name: "Near Threatened", value: species.filter((s) => s.iucn_category === "NT").length, color: "#84cc16" },
    { name: "Vulnerable", value: species.filter((s) => s.iucn_category === "VU").length, color: "#f59e0b" },
    { name: "Endangered", value: species.filter((s) => s.iucn_category === "EN").length, color: "#f97316" },
    { name: "Critically Endangered", value: species.filter((s) => s.iucn_category === "CR").length, color: "#ef4444" },
    { name: "Data Deficient", value: species.filter((s) => s.iucn_category === "DD").length, color: "#6b7280" },
  ].filter((d) => d.value > 0);

  // Habitat distribution
  const habitatDistribution = [
    { name: "Marine", value: species.filter((s) => s.habitat_type === "marine").length },
    { name: "Freshwater", value: species.filter((s) => s.habitat_type === "freshwater").length },
    { name: "Coral Reef", value: species.filter((s) => s.habitat_type === "coral_reef").length },
    { name: "Deep Sea", value: species.filter((s) => s.habitat_type === "deep_sea").length },
    { name: "Migratory", value: species.filter((s) => s.habitat_type === "migratory").length },
    { name: "Polar", value: species.filter((s) => s.habitat_type === "polar").length },
  ];

  const liveTemperature = temperatureResource.data.find((row) => row.sea_surface_temp !== null);
  const livePH = acidificationResource.data.find((row) => row.ph !== null);
  const latestTemp = temperatureTrends[temperatureTrends.length - 1];
  const latestPH = oceanPHData[oceanPHData.length - 1];
  const liveTemperatureChartData = temperatureResource.data
        .filter((row) => row.sea_surface_temp !== null && /^\d{4}/.test(row.observation_date ?? ""))
        .map((row) => ({
          year: Number(row.observation_date?.slice(0, 4)),
          global_anomaly: row.sea_surface_temp ?? 0,
          arctic_anomaly: 0,
          tropical_anomaly: 0,
        }));
  const hasLiveTemperatureChartData = liveTemperatureChartData.length > 0;
  const temperatureChartData = hasLiveTemperatureChartData
    ? liveTemperatureChartData
    : temperatureTrends;
  const livePHChartData = acidificationResource.data
        .filter((row) => row.ph !== null && /^\d{4}/.test(row.observation_date ?? ""))
        .map((row) => ({
          year: Number(row.observation_date?.slice(0, 4)),
          global_mean_ph: row.ph ?? 0,
          arctic_ph: 0,
          tropical_ph: 0,
        }));
  const hasLivePHChartData = livePHChartData.length > 0;
  const phChartData = hasLivePHChartData ? livePHChartData : oceanPHData;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-white mb-2">Global Fish Biodiversity Dashboard</h1>
        <p className="text-gray-400">
          Real-time monitoring of fish species conservation status, ocean health indicators, and biodiversity trends.
        </p>
      </motion.div>
      <div className="mb-6 flex flex-wrap gap-x-4 gap-y-1">
        <ApiDataNotice status={speciesResource.status} error={speciesResource.error} resource="species" />
        <ApiDataNotice status={temperatureResource.status} error={temperatureResource.error} resource="temperature observations" />
        <ApiDataNotice status={acidificationResource.status} error={acidificationResource.error} resource="pH observations" />
        <span className="text-xs text-gray-600">
          IUCN enrichments, coral indicators, and hotspot totals use sample data because the backend does not expose those dashboard aggregates.
        </span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Species Recorded"
          value={totalSpecies}
          subtitle="Across all habitats"
          icon={Fish}
          color="blue"
          delay={0}
        />
        <StatCard
          title="Threatened Species"
          value={threatened}
          subtitle="VU + EN + CR categories"
          icon={AlertTriangle}
          trend="down"
          color="orange"
          delay={0.1}
        />
        <StatCard
          title="Critically Endangered"
          value={criticallyEndangered}
          subtitle="Highest risk category"
          icon={Shield}
          trend="down"
          color="red"
          delay={0.2}
        />
        <StatCard
          title="Declining Populations"
          value={declining}
          subtitle="Negative trend observed"
          icon={TrendingDown}
          trend="down"
          color="purple"
          delay={0.3}
        />
      </div>

      {/* Environmental Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title={liveTemperature ? "Latest Sea Surface Temp" : "Ocean Temp Anomaly"}
          value={liveTemperature ? `${liveTemperature.sea_surface_temp}°C` : `+${latestTemp.global_anomaly}°C`}
          subtitle={liveTemperature ? liveTemperature.region_name : "vs 1971-2000 baseline"}
          icon={Thermometer}
          trend="up"
          color="red"
          delay={0.4}
        />
        <StatCard
          title="Ocean pH Level"
          value={(livePH?.ph ?? latestPH.global_mean_ph).toFixed(2)}
          subtitle={livePH ? livePH.region_name : "Acidification trend"}
          icon={Droplets}
          trend="down"
          color="cyan"
          delay={0.5}
        />
        <StatCard
          title="Marine Hotspots"
          value={biodiversityHotspots.filter((h) => h.type === "marine").length}
          subtitle="Global biodiversity areas"
          icon={Globe}
          color="green"
          delay={0.6}
        />
        <StatCard
          title="Coral Reef Risk"
          value={`${Math.round(coralHealthData.reduce((a, b) => a + b.bleaching_risk, 0) / coralHealthData.length * 100)}%`}
          subtitle="Average bleaching risk"
          icon={Waves}
          trend="up"
          color="orange"
          delay={0.7}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Temperature Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-1">Global Ocean Temperature Anomaly</h3>
          <p className="text-xs text-gray-500 mb-4">Source: NOAA OISST v2.1 (°C relative to 1971-2000 baseline)</p>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={temperatureChartData}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} domain={hasLiveTemperatureChartData ? ["auto", "auto"] : [0, 1.2]} />
              <Tooltip
                contentStyle={{ backgroundColor: "rgba(13, 31, 60, 0.95)", border: "1px solid rgba(56, 189, 248, 0.2)", borderRadius: "8px", color: "#e8f4f8" }}
              />
              <Area type="monotone" dataKey="global_anomaly" stroke="#0ea5e9" fill="url(#tempGradient)" strokeWidth={2} name={hasLiveTemperatureChartData ? "Sea surface temperature (°C)" : "Global anomaly"} />
              {!hasLiveTemperatureChartData && (
                <Area type="monotone" dataKey="arctic_anomaly" stroke="#f97316" fill="none" strokeWidth={1.5} strokeDasharray="4 2" name="Arctic" />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* IUCN Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-1">Conservation Status Distribution</h3>
          <p className="text-xs text-gray-500 mb-4">IUCN Red List categories (tracked species)</p>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={iucnDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
              >
                {iucnDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: "rgba(13, 31, 60, 0.95)", border: "1px solid rgba(56, 189, 248, 0.2)", borderRadius: "8px", color: "#e8f4f8" }}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px", color: "#9ca3af" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Second Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Ocean pH Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-1">Ocean Acidification (pH Trend)</h3>
          <p className="text-xs text-gray-500 mb-4">Source: GOA-ON (Global Ocean Acidification Observing Network)</p>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={phChartData}>
              <defs>
                <linearGradient id="phGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} domain={[7.9, 8.2]} />
              <Tooltip
                contentStyle={{ backgroundColor: "rgba(13, 31, 60, 0.95)", border: "1px solid rgba(56, 189, 248, 0.2)", borderRadius: "8px", color: "#e8f4f8" }}
              />
              <Area type="monotone" dataKey="global_mean_ph" stroke="#06b6d4" fill="url(#phGradient)" strokeWidth={2} name={hasLivePHChartData ? "Observed pH" : "Global Mean"} />
              {!hasLivePHChartData && (
                <Area type="monotone" dataKey="arctic_ph" stroke="#8b5cf6" fill="none" strokeWidth={1.5} strokeDasharray="4 2" name="Arctic" />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Habitat Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-1">Species by Habitat Type</h3>
          <p className="text-xs text-gray-500 mb-4">Distribution across aquatic environments</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={habitatDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#6b7280" fontSize={11} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: "rgba(13, 31, 60, 0.95)", border: "1px solid rgba(56, 189, 248, 0.2)", borderRadius: "8px", color: "#e8f4f8" }}
              />
              <Bar dataKey="value" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Species Count" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Coral Health & Hotspots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Coral Health */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-1">Coral Reef Health Indicators</h3>
          <p className="text-xs text-gray-500 mb-4">Source: NOAA Coral Reef Watch - Bleaching risk assessment</p>
          <div className="space-y-3">
            {coralHealthData.slice(0, 6).map((coral) => (
              <div key={coral.region} className="flex items-center justify-between">
                <span className="text-sm text-gray-300">{coral.region}</span>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-ocean-deep rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${coral.bleaching_risk * 100}%`,
                        backgroundColor: coral.bleaching_risk > 0.6 ? "#ef4444" : coral.bleaching_risk > 0.4 ? "#f59e0b" : "#10b981",
                      }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 w-10 text-right">
                    {Math.round(coral.bleaching_risk * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Biodiversity Hotspots */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-1">Biodiversity Hotspots</h3>
          <p className="text-xs text-gray-500 mb-4">Key marine and freshwater biodiversity areas</p>
          <div className="space-y-3">
            {biodiversityHotspots.slice(0, 6).map((hotspot) => (
              <div key={hotspot.name} className="flex items-center justify-between">
                <div>
                  <span className="text-sm text-gray-300">{hotspot.name}</span>
                  <span className="ml-2 text-xs text-gray-500">
                    {hotspot.type === "marine" ? "🌊" : "🏞️"} {hotspot.species_richness} spp.
                  </span>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    hotspot.threat_level === "critical"
                      ? "bg-red-500/20 text-red-400"
                      : hotspot.threat_level === "high"
                      ? "bg-orange-500/20 text-orange-400"
                      : hotspot.threat_level === "moderate"
                      ? "bg-yellow-500/20 text-yellow-400"
                      : "bg-green-500/20 text-green-400"
                  }`}
                >
                  {hotspot.threat_level}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}