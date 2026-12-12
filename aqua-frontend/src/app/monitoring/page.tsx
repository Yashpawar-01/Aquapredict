"use client";

import { useCallback, useState } from "react";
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
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { Thermometer, Droplets, Waves, Fish } from "lucide-react";
import {
  temperatureTrends,
  oceanPHData,
  coralHealthData,
  freshwaterQuality,
  climateProjections,
} from "@/data/environment";
import { apiClient, type EnvironmentRecord } from "@/lib/api";
import { ApiDataNotice, useApiResource, type ApiResource } from "@/lib/api-state";

type TabId = "ocean" | "freshwater" | "coral" | "projections";

const tabs: { id: TabId; label: string; icon: typeof Waves }[] = [
  { id: "ocean", label: "Ocean Conditions", icon: Thermometer },
  { id: "freshwater", label: "Freshwater Quality", icon: Droplets },
  { id: "coral", label: "Coral Reef Health", icon: Waves },
  { id: "projections", label: "Climate Projections", icon: Fish },
];

const tooltipStyle = {
  backgroundColor: "rgba(13, 31, 60, 0.95)",
  border: "1px solid rgba(56, 189, 248, 0.2)",
  borderRadius: "8px",
  color: "#e8f4f8",
};

const emptyEnvironmentRecords: EnvironmentRecord[] = [];

export default function MonitoringPage() {
  const [activeTab, setActiveTab] = useState<TabId>("ocean");
  const loadTemperature = useCallback((signal: AbortSignal) =>
    apiClient.environment.temperature({ limit: 500 }, { signal }), []);
  const loadAcidification = useCallback((signal: AbortSignal) =>
    apiClient.environment.acidification({ limit: 500 }, { signal }), []);
  const loadOxygen = useCallback((signal: AbortSignal) =>
    apiClient.environment.oxygen({ limit: 500 }, { signal }), []);
  const temperatureResource = useApiResource(
    "monitoring-temperature",
    emptyEnvironmentRecords,
    loadTemperature,
  );
  const acidificationResource = useApiResource(
    "monitoring-acidification",
    emptyEnvironmentRecords,
    loadAcidification,
  );
  const oxygenResource = useApiResource(
    "monitoring-oxygen",
    emptyEnvironmentRecords,
    loadOxygen,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Environment Monitor</h1>
        <p className="text-gray-400">
          Track sea surface temperature, ocean acidification, dissolved oxygen, coral health, and freshwater quality with real-time data and trends.
        </p>
      </motion.div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-ocean-accent/20 text-ocean-accent border border-ocean-accent/30"
                : "bg-white/5 text-gray-300 border border-transparent hover:bg-white/10"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {(activeTab === "coral" || activeTab === "projections") && (
        <p className="mb-5 text-xs text-gray-500">
          This view uses sample data: the backend does not currently expose coral-health or climate-projection endpoints.
        </p>
      )}

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === "ocean" && (
          <OceanTab
            temperature={temperatureResource}
            acidification={acidificationResource}
            oxygen={oxygenResource}
          />
        )}
        {activeTab === "freshwater" && <FreshwaterTab oxygen={oxygenResource} />}
        {activeTab === "coral" && <CoralTab />}
        {activeTab === "projections" && <ProjectionsTab />}
      </motion.div>
    </div>
  );
}

function latestRecord(records: EnvironmentRecord[]): EnvironmentRecord | undefined {
  return records.reduce<EnvironmentRecord | undefined>((latest, record) => {
    if (!latest || (record.observation_date ?? "") > (latest.observation_date ?? "")) {
      return record;
    }
    return latest;
  }, undefined);
}

function OceanTab({
  temperature,
  acidification,
  oxygen,
}: {
  temperature: ApiResource<EnvironmentRecord[]>;
  acidification: ApiResource<EnvironmentRecord[]>;
  oxygen: ApiResource<EnvironmentRecord[]>;
}) {
  const latest = temperatureTrends[temperatureTrends.length - 1];
  const latestPH = oceanPHData[oceanPHData.length - 1];
  const liveTemperature = latestRecord(
    temperature.data.filter((record) => record.sea_surface_temp !== null),
  );
  const livePH = latestRecord(acidification.data.filter((record) => record.ph !== null));
  const liveOxygen = latestRecord(oxygen.data.filter((record) => record.dissolved_oxygen !== null));

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <ApiDataNotice status={temperature.status} error={temperature.error} resource="temperature observations" />
        <ApiDataNotice status={acidification.status} error={acidification.error} resource="acidification observations" />
        <ApiDataNotice status={oxygen.status} error={oxygen.error} resource="oxygen observations" />
      </div>
      {(liveTemperature || livePH || liveOxygen) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {liveTemperature && (
            <div className="glass-card p-4">
              <p className="text-xs text-gray-400 mb-1">Latest backend water temperature</p>
              <p className="text-2xl font-bold text-ocean-accent">{liveTemperature.sea_surface_temp}°C</p>
              <p className="text-xs text-gray-500 mt-1">{liveTemperature.region_name} · {liveTemperature.observation_date ?? "Date unavailable"}</p>
            </div>
          )}
          {livePH && (
            <div className="glass-card p-4">
              <p className="text-xs text-gray-400 mb-1">Latest backend pH observation</p>
              <p className="text-2xl font-bold text-cyan-400">{livePH.ph}</p>
              <p className="text-xs text-gray-500 mt-1">{livePH.region_name} · {livePH.observation_date ?? "Date unavailable"}</p>
            </div>
          )}
          {liveOxygen && (
            <div className="glass-card p-4">
              <p className="text-xs text-gray-400 mb-1">Latest backend dissolved oxygen</p>
              <p className="text-2xl font-bold text-emerald-400">{liveOxygen.dissolved_oxygen} mg/L</p>
              <p className="text-xs text-gray-500 mt-1">{liveOxygen.region_name} · {liveOxygen.observation_date ?? "Date unavailable"}</p>
            </div>
          )}
        </div>
      )}
      <p className="text-xs text-gray-600">
        Backend observations above are live. Historical regional charts below are sample fallback data; the API does not provide those time series.
      </p>
      {/* Key Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-4">
          <p className="text-xs text-gray-400 mb-1">Current SST Anomaly (2024)</p>
          <p className="text-2xl font-bold text-red-400">+{latest.global_anomaly}°C</p>
          <p className="text-xs text-gray-500 mt-1">vs 1971-2000 baseline</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-gray-400 mb-1">Arctic Anomaly</p>
          <p className="text-2xl font-bold text-orange-400">+{latest.arctic_anomaly}°C</p>
          <p className="text-xs text-gray-500 mt-1">Amplified polar warming</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-gray-400 mb-1">Ocean pH</p>
          <p className="text-2xl font-bold text-cyan-400">{latestPH.global_mean_ph.toFixed(2)}</p>
          <p className="text-xs text-gray-500 mt-1">Down from 8.17 in 1980</p>
        </div>
      </div>

      {/* Temperature Chart */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-1">Global Sea Surface Temperature Anomaly</h3>
        <p className="text-xs text-gray-500 mb-4">Source: NOAA OISST v2.1 (°C relative to 1971-2000 baseline)</p>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={temperatureTrends}>
            <defs>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} domain={[0, 1.2]} label={{ value: "°C", angle: -90, position: "insideLeft", fill: "#6b7280" }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "12px", color: "#9ca3af" }} />
            <Area type="monotone" dataKey="global_anomaly" stroke="#0ea5e9" fill="url(#tempGrad)" strokeWidth={2} name="Global" />
            <Area type="monotone" dataKey="arctic_anomaly" stroke="#f97316" fill="none" strokeWidth={1.5} strokeDasharray="4 2" name="Arctic" />
            <Area type="monotone" dataKey="tropical_anomaly" stroke="#10b981" fill="none" strokeWidth={1.5} strokeDasharray="4 2" name="Tropical" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* pH Chart */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-1">Ocean Acidification (pH Trend)</h3>
        <p className="text-xs text-gray-500 mb-4">Source: GOA-ON (Global Ocean Acidification Observing Network)</p>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={oceanPHData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} domain={[7.9, 8.2]} label={{ value: "pH", angle: -90, position: "insideLeft", fill: "#6b7280" }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "12px", color: "#9ca3af" }} />
            <Line type="monotone" dataKey="global_mean_ph" stroke="#06b6d4" strokeWidth={2} name="Global Mean" dot={{ r: 4 }} />
            <Line type="monotone" dataKey="arctic_ph" stroke="#8b5cf6" strokeWidth={1.5} strokeDasharray="4 2" name="Arctic" dot={{ r: 3 }} />
            <Line type="monotone" dataKey="tropical_ph" stroke="#10b981" strokeWidth={1.5} strokeDasharray="4 2" name="Tropical" dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function FreshwaterTab({ oxygen }: { oxygen: ApiResource<EnvironmentRecord[]> }) {
  return (
    <div className="space-y-6">
      <ApiDataNotice status={oxygen.status} error={oxygen.error} resource="environment observations" />
      {oxygen.data.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-1">Backend Water-Quality Observations</h3>
          <p className="text-xs text-gray-500 mb-4">
            These observations are live, but the backend does not identify them as freshwater-only measurements.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-glass-border">
                  <th className="text-left py-2 px-3 text-gray-400">Region</th>
                  <th className="text-right py-2 px-3 text-gray-400">Temp</th>
                  <th className="text-right py-2 px-3 text-gray-400">Oxygen</th>
                  <th className="text-right py-2 px-3 text-gray-400">pH</th>
                  <th className="text-right py-2 px-3 text-gray-400">Observed</th>
                </tr>
              </thead>
              <tbody>
                {oxygen.data.slice(0, 20).map((record) => (
                  <tr key={record.id} className="border-b border-glass-border/50">
                    <td className="py-2 px-3 text-white">{record.region_name}</td>
                    <td className="py-2 px-3 text-right text-gray-300">{record.sea_surface_temp ?? "N/A"}</td>
                    <td className="py-2 px-3 text-right text-gray-300">{record.dissolved_oxygen ?? "N/A"}</td>
                    <td className="py-2 px-3 text-right text-gray-300">{record.ph ?? "N/A"}</td>
                    <td className="py-2 px-3 text-right text-gray-400">{record.observation_date ?? "N/A"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="text-xs text-gray-600">
        The freshwater-specific table and pollution-index chart below are sample fallback data; the backend has no freshwater endpoint.
      </p>
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-1">Freshwater Quality by Region</h3>
        <p className="text-xs text-gray-500 mb-4">Monitoring key river systems and lakes worldwide</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-glass-border">
                <th className="text-left py-2 px-3 text-gray-400 font-medium">Region</th>
                <th className="text-right py-2 px-3 text-gray-400 font-medium">Temp (°C)</th>
                <th className="text-right py-2 px-3 text-gray-400 font-medium">DO (mg/L)</th>
                <th className="text-right py-2 px-3 text-gray-400 font-medium">pH</th>
                <th className="text-right py-2 px-3 text-gray-400 font-medium">Pollution Index</th>
                <th className="text-center py-2 px-3 text-gray-400 font-medium">Trend</th>
              </tr>
            </thead>
            <tbody>
              {freshwaterQuality.map((fw) => (
                <tr key={fw.region} className="border-b border-glass-border/50 hover:bg-white/5 transition-colors">
                  <td className="py-2.5 px-3 text-white font-medium">{fw.region}</td>
                  <td className="py-2.5 px-3 text-right text-gray-300">{fw.water_temp}</td>
                  <td className="py-2.5 px-3 text-right text-gray-300">{fw.dissolved_oxygen}</td>
                  <td className="py-2.5 px-3 text-right text-gray-300">{fw.ph}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      fw.pollution_index > 60 ? "bg-red-500/20 text-red-400" :
                      fw.pollution_index > 40 ? "bg-orange-500/20 text-orange-400" :
                      "bg-green-500/20 text-green-400"
                    }`}>
                      {fw.pollution_index}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`text-xs ${
                      fw.trend === "improving" ? "text-green-400" :
                      fw.trend === "declining" ? "text-red-400" : "text-gray-400"
                    }`}>
                      {fw.trend === "improving" ? "↑" : fw.trend === "declining" ? "↓" : "→"} {fw.trend}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pollution Index Chart */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-1">Pollution Index Comparison</h3>
        <p className="text-xs text-gray-500 mb-4">Lower is better (0-100 scale)</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={freshwaterQuality} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis type="number" stroke="#6b7280" fontSize={12} domain={[0, 100]} />
            <YAxis type="category" dataKey="region" stroke="#6b7280" fontSize={11} width={120} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="pollution_index" name="Pollution Index" radius={[0, 4, 4, 0]}>
              {freshwaterQuality.map((entry) => (
                <Bar
                  key={entry.region}
                  fill={entry.pollution_index > 60 ? "#ef4444" : entry.pollution_index > 40 ? "#f59e0b" : "#10b981"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function CoralTab() {
  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-1">Coral Reef Bleaching Risk Assessment</h3>
        <p className="text-xs text-gray-500 mb-4">Source: NOAA Coral Reef Watch - Degree Heating Weeks (DHW)</p>
        <div className="space-y-4">
          {coralHealthData.map((coral) => (
            <div key={coral.region} className="p-4 bg-white/5 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-white">{coral.region}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  coral.bleaching_risk > 0.6 ? "bg-red-500/20 text-red-400" :
                  coral.bleaching_risk > 0.4 ? "bg-orange-500/20 text-orange-400" :
                  "bg-green-500/20 text-green-400"
                }`}>
                  {Math.round(coral.bleaching_risk * 100)}% risk
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-gray-400">DHW:</span>{" "}
                  <span className="text-white">{coral.current_temp_stress}</span>
                </div>
                <div>
                  <span className="text-gray-400">Recovery:</span>{" "}
                  <span className="text-white">{Math.round(coral.recovery_potential * 100)}%</span>
                </div>
                <div>
                  <span className="text-gray-400">Assessed:</span>{" "}
                  <span className="text-white">{coral.last_assessment}</span>
                </div>
              </div>
              <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${coral.bleaching_risk * 100}%`,
                    backgroundColor: coral.bleaching_risk > 0.6 ? "#ef4444" : coral.bleaching_risk > 0.4 ? "#f59e0b" : "#10b981",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectionsTab() {
  const [scenario, setScenario] = useState<"ssp126" | "ssp245" | "ssp370" | "ssp585">("ssp585");

  const scenarioLabels: Record<string, string> = {
    ssp126: "SSP1-2.6 (Low)",
    ssp245: "SSP2-4.5 (Medium)",
    ssp370: "SSP3-7.0 (High)",
    ssp585: "SSP5-8.5 (Very High)",
  };

  const projectionData = climateProjections.map((p) => ({
    year: p.year,
    temp_anomaly: p[scenario].temp_anomaly,
    ph_change: p[scenario].ph_change,
    oxygen_change: p[scenario].oxygen_change,
  }));

  return (
    <div className="space-y-6">
      {/* Scenario Selector */}
      <div className="flex flex-wrap gap-2">
        {(["ssp126", "ssp245", "ssp370", "ssp585"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setScenario(s)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              scenario === s
                ? "bg-ocean-accent/20 text-ocean-accent border border-ocean-accent/30"
                : "bg-white/5 text-gray-300 border border-transparent hover:bg-white/10"
            }`}
          >
            {scenarioLabels[s]}
          </button>
        ))}
      </div>

      {/* Temperature Projection */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-1">
          Projected Temperature Anomaly — {scenarioLabels[scenario]}
        </h3>
        <p className="text-xs text-gray-500 mb-4">CMIP6 multi-model mean projection (°C above pre-industrial)</p>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={projectionData}>
            <defs>
              <linearGradient id="projTempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="temp_anomaly" stroke="#ef4444" fill="url(#projTempGrad)" strokeWidth={2} name="Temp Anomaly (°C)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* pH & Oxygen Projections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-1">pH Change Projection</h3>
          <p className="text-xs text-gray-500 mb-4">Ocean acidification under {scenarioLabels[scenario]}</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="ph_change" stroke="#06b6d4" strokeWidth={2} name="pH Change" dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-1">Dissolved Oxygen Change</h3>
          <p className="text-xs text-gray-500 mb-4">Deoxygenation under {scenarioLabels[scenario]} (mg/L)</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="oxygen_change" stroke="#8b5cf6" strokeWidth={2} name="O₂ Change (mg/L)" dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}