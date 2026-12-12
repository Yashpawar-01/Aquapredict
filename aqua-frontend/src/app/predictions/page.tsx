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
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
} from "recharts";
import { Brain, AlertTriangle, TrendingDown } from "lucide-react";
import { fishSpecies } from "@/data/species";
import { getHabitatSuitability, getExtinctionRisk } from "@/data/predictions";
import { IUCNBadge } from "@/components/IUCNBadge";

const tooltipStyle = {
  backgroundColor: "rgba(13, 31, 60, 0.95)",
  border: "1px solid rgba(56, 189, 248, 0.2)",
  borderRadius: "8px",
  color: "#e8f4f8",
};

export default function PredictionsPage() {
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<number>(1);
  const species = fishSpecies.find((s) => s.id === selectedSpeciesId);
  const habitat = getHabitatSuitability(selectedSpeciesId);
  const risk = getExtinctionRisk(selectedSpeciesId);

  const suitabilityData = habitat
    ? habitat.future_suitability.map((score, i) => ({
        year: [2030, 2040, 2050, 2075, 2100][i],
        suitability: Math.round(score * 100),
      }))
    : [];

  const riskData = risk
    ? risk.projected_risk.map((r) => ({
        year: r.year,
        risk: Math.round(r.risk * 100),
        low: Math.round(r.confidence_low * 100),
        high: Math.round(r.confidence_high * 100),
      }))
    : [];

  const driverData = habitat
    ? habitat.key_drivers.map((d) => ({
        factor: d.factor,
        importance: Math.round(d.importance * 100),
      }))
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Brain className="h-8 w-8 text-purple-400" />
          AI Habitat & Extinction Risk Predictions
        </h1>
        <p className="text-gray-400">
          Machine learning models estimate current and future habitat suitability and extinction risk using ensemble methods, spatial cross-validation, and CMIP6 climate projections.
        </p>
      </motion.div>

      {/* Species Selector */}
      <div className="mb-8">
        <label className="block text-sm text-gray-400 mb-2">Select Species</label>
        <select
          value={selectedSpeciesId}
          onChange={(e) => setSelectedSpeciesId(Number(e.target.value))}
          className="w-full sm:w-80 px-4 py-2.5 bg-white/5 border border-glass-border rounded-xl text-white focus:outline-none focus:border-ocean-accent/50 transition-all"
        >
          {fishSpecies.map((s) => (
            <option key={s.id} value={s.id} className="bg-ocean-deep">
              {s.common_name} ({s.scientific_name})
            </option>
          ))}
        </select>
      </div>

      {species && habitat && risk && (
        <motion.div key={selectedSpeciesId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-4">
              <p className="text-xs text-gray-400 mb-1">Current Habitat Suitability</p>
              <p className="text-2xl font-bold text-ocean-accent">
                {Math.round(habitat.current_suitability * 100)}%
              </p>
              <p className="text-xs text-gray-500 mt-1">Model: {habitat.model_type}</p>
            </div>
            <div className="glass-card p-4">
              <p className="text-xs text-gray-400 mb-1">Extinction Risk</p>
              <p className={`text-2xl font-bold ${
                risk.risk_category === "critical" ? "text-red-400" :
                risk.risk_category === "very_high" ? "text-orange-400" :
                risk.risk_category === "high" ? "text-yellow-400" : "text-green-400"
              }`}>
                {Math.round(risk.current_risk * 100)}%
              </p>
              <p className="text-xs text-gray-500 mt-1 capitalize">{risk.risk_category.replace("_", " ")} risk</p>
            </div>
            <div className="glass-card p-4">
              <p className="text-xs text-gray-400 mb-1">Projected Habitat Loss</p>
              <p className="text-2xl font-bold text-orange-400">{risk.habitat_loss_percent}%</p>
              <p className="text-xs text-gray-500 mt-1">By 2100 (SSP3-7.0)</p>
            </div>
            <div className="glass-card p-4">
              <p className="text-xs text-gray-400 mb-1">Model Confidence</p>
              <p className="text-2xl font-bold text-cyan-400">{Math.round(habitat.confidence * 100)}%</p>
              <p className="text-xs text-gray-500 mt-1">Uncertainty: ±{Math.round(risk.model_uncertainty * 100)}%</p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Habitat Suitability Projection */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-white mb-1">Habitat Suitability Projection</h3>
              <p className="text-xs text-gray-500 mb-4">SSP2-4.5 intermediate scenario</p>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={suitabilityData}>
                  <defs>
                    <linearGradient id="suitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} domain={[0, 100]} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, "Suitability"]} />
                  <Area type="monotone" dataKey="suitability" stroke="#0ea5e9" fill="url(#suitGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Extinction Risk Projection */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-white mb-1">Extinction Risk Projection</h3>
              <p className="text-xs text-gray-500 mb-4">SSP3-7.0 high emissions scenario with confidence bands</p>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={riskData}>
                  <defs>
                    <linearGradient id="riskBand" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} domain={[0, 100]} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [`${v}%`, name]} />
                  <Area type="monotone" dataKey="high" stroke="none" fill="url(#riskBand)" name="Upper" />
                  <Area type="monotone" dataKey="low" stroke="none" fill="#0d1f3c" name="Lower" />
                  <Line type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={2} name="Risk" dot={{ r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Key Drivers & Population */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Environmental Drivers */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-white mb-1">Key Environmental Drivers</h3>
              <p className="text-xs text-gray-500 mb-4">Feature importance from ensemble model</p>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={driverData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="factor" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                  <Radar name="Importance" dataKey="importance" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, "Importance"]} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Population Projection */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-white mb-1">Population Projection</h3>
              <p className="text-xs text-gray-500 mb-4">Modeled population trajectory under current threats</p>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={risk.population_projection.map((p) => ({ year: p.year, estimate: p.estimate }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="estimate" stroke="#f59e0b" strokeWidth={2} name="Population Index" dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Species Info Bar */}
          <div className="glass-card p-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400">Species:</span>
              <span className="text-sm font-medium text-white">{species.common_name}</span>
              <span className="text-xs text-gray-500 italic">({species.scientific_name})</span>
            </div>
            <IUCNBadge category={species.iucn_category} showLabel />
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <AlertTriangle className="h-3.5 w-3.5 text-orange-400" />
              {species.threats.length} identified threats
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <TrendingDown className="h-3.5 w-3.5 text-red-400" />
              <span className="capitalize">{species.population_trend}</span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}