"use client";

import { motion } from "framer-motion";
import { Brain, Database, Globe, Waves, Shield, BarChart3 } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Methodology & About</h1>
        <p className="text-gray-400">
          How AquaPredict monitors global fish biodiversity and predicts extinction risk using AI and open scientific data.
        </p>
      </motion.div>

      {/* Content */}
      <div className="space-y-8">
        {/* Overview */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-ocean-accent" />
            Platform Overview
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed mb-4">
            AquaPredict is a predictive platform for fish habitat suitability, extinction risk, and climate-change impacts on global fish biodiversity. It integrates occurrence data from GBIF and OBIS, conservation assessments from the IUCN Red List, species traits from FishBase, and environmental monitoring data from NOAA, Copernicus Marine, and the Global Ocean Acidification Observing Network.
          </p>
          <p className="text-sm text-gray-300 leading-relaxed">
            The platform uses machine learning models trained on historical occurrence and environmental data to predict how climate change scenarios will affect fish habitats worldwide, and generates species-specific conservation recommendations.
          </p>
        </motion.section>

        {/* Data Sources */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Database className="h-5 w-5 text-cyan-400" />
            Data Sources
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { name: "GBIF", desc: "Global Biodiversity Information Facility - species occurrence records" },
              { name: "OBIS", desc: "Ocean Biodiversity Information System - marine observation data" },
              { name: "IUCN Red List", desc: "Conservation status assessments and threat categorizations" },
              { name: "FishBase", desc: "Species traits, taxonomy, and life history data" },
              { name: "NOAA OISST", desc: "Sea surface temperature monitoring (v2.1)" },
              { name: "GOA-ON", desc: "Global Ocean Acidification Observing Network - pH data" },
              { name: "NOAA Coral Reef Watch", desc: "Coral bleaching risk and Degree Heating Weeks" },
              { name: "CMIP6", desc: "Coupled Model Intercomparison Project Phase 6 climate projections" },
            ].map((source) => (
              <div key={source.name} className="p-3 bg-white/5 rounded-xl">
                <p className="text-sm font-medium text-white">{source.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{source.desc}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* ML Models */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-400" />
            Machine Learning Approach
          </h2>
          <div className="space-y-4">
            <div className="p-4 bg-white/5 rounded-xl">
              <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-ocean-accent" />
                Habitat Suitability Model
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Ensemble of Random Forest and XGBoost classifiers trained on GBIF occurrence points with environmental predictors (SST, dissolved oxygen, salinity, depth, pH). Validated using spatial block cross-validation (blocked 5-fold) to account for spatial autocorrelation. Outputs probability of habitat suitability (0–1 scale) with confidence intervals from ensemble variance.
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-xl">
              <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <Shield className="h-4 w-4 text-red-400" />
                Extinction Risk Model
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Combines IUCN assessment data, population trend analysis, habitat loss projections, and climate stress indices to estimate current and projected extinction risk. Uses Bayesian hierarchical models with species-specific random effects. Risk categories: low, moderate, high, very high, critical.
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-xl">
              <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                <Waves className="h-4 w-4 text-ocean-turquoise" />
                Climate Scenario Engine
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Integrates CMIP6 Shared Socioeconomic Pathways (SSP1-2.6 through SSP5-8.5) to project environmental changes (temperature, pH, dissolved oxygen) through 2100. Species responses are modeled by overlaying projected environmental conditions onto species habitat requirements and occurrence-based niche models.
              </p>
            </div>
          </div>
        </motion.section>

        {/* Conservation Recommendations */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-400" />
            Conservation Recommendation Engine
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed mb-4">
            Conservation actions are generated by a rule-based expert system that maps identified threats and species traits to evidence-based intervention strategies. Each recommendation includes:
          </p>
          <ul className="space-y-2 text-sm text-gray-300">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              Priority ranking based on threat severity and population trajectory
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              Urgency classification (immediate, high, medium, long-term)
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              Expected outcomes with timeline estimates from published studies
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              Scientific basis referencing peer-reviewed methodologies
            </li>
          </ul>
        </motion.section>

        {/* Limitations */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6 border border-yellow-500/20"
        >
          <h2 className="text-xl font-semibold text-white mb-4">Important Limitations</h2>
          <ul className="space-y-2 text-sm text-gray-300">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0" />
              All projections are modeled scenarios, not predictions of certainty. Actual outcomes depend on future emissions, ocean dynamics, and biological responses not fully captured by models.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0" />
              Occurrence data has spatial and temporal biases (coastal regions better sampled than deep ocean; temperate better than tropical).
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0" />
              Climate projections carry inherent uncertainty, especially at regional scales and longer time horizons.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0" />
              Conservation recommendations are decision-support tools, not substitutes for expert assessment and local context.
            </li>
          </ul>
        </motion.section>
      </div>
    </div>
  );
}