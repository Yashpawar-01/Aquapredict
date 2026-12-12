"use client";

import { motion } from "framer-motion";
import { Database, ExternalLink, Globe, Waves, Fish, Shield } from "lucide-react";

const sources = [
  {
    name: "GBIF",
    fullName: "Global Biodiversity Information Facility",
    url: "https://www.gbif.org",
    description: "The primary source for species occurrence records. Provides millions of georeferenced observation points for fish species worldwide, aggregated from museums, research institutions, and citizen science programs.",
    dataUsed: "Species occurrence points (latitude/longitude), observation dates, organism quantities, recording sources.",
    icon: Globe,
    color: "text-blue-400",
  },
  {
    name: "OBIS",
    fullName: "Ocean Biodiversity Information System",
    url: "https://obis.org",
    description: "Ocean-specific biodiversity data platform focusing on marine species. Complements GBIF with deeper ocean coverage and standardized marine observation protocols.",
    dataUsed: "Marine occurrence records, depth data, oceanographic context, taxonomic verification.",
    icon: Waves,
    color: "text-cyan-400",
  },
  {
    name: "IUCN Red List",
    fullName: "IUCN Red List of Threatened Species",
    url: "https://www.iucnredlist.org",
    description: "The world's most comprehensive inventory of global conservation status. Provides standardized extinction risk assessments based on population trends, range size, and threat analysis.",
    dataUsed: "IUCN categories (LC, NT, VU, EN, CR, EW, EX, DD), population trends, threat classifications, assessment dates.",
    icon: Shield,
    color: "text-red-400",
  },
  {
    name: "FishBase",
    fullName: "FishBase Species Database",
    url: "https://www.fishbase.se",
    description: "The global species database of fishes. Provides comprehensive taxonomic, morphological, and life history information for over 34,000 extant fish species.",
    dataUsed: "Taxonomy (class, order, family), habitat requirements, depth/temperature/salinity ranges, diet, reproduction.",
    icon: Fish,
    color: "text-orange-400",
  },
  {
    name: "NOAA OISST",
    fullName: "NOAA Optimum Interpolation Sea Surface Temperature",
    url: "https://www.ncei.noaa.gov/products/optimally-interpolated-sea-surface-temperature",
    description: "High-resolution global sea surface temperature dataset combining satellite and in-situ observations. Used for current ocean temperature monitoring and trend analysis.",
    dataUsed: "Global and regional SST anomalies (v2.1), relative to 1971-2000 baseline, 0.25° resolution.",
    icon: Database,
    color: "text-emerald-400",
  },
  {
    name: "GOA-ON",
    fullName: "Global Ocean Acidification Observing Network",
    url: "https://goa-on.org",
    description: "International network monitoring ocean carbonate chemistry. Provides pH and carbonate system data critical for understanding ocean acidification impacts on marine life.",
    dataUsed: "Global and regional ocean pH measurements, acidification trends, carbonate chemistry parameters.",
    icon: Database,
    color: "text-purple-400",
  },
  {
    name: "NOAA Coral Reef Watch",
    fullName: "NOAA Coral Reef Watch Program",
    url: "https://coralreefwatch.noaa.gov",
    description: "Satellite-based coral reef monitoring system providing real-time bleaching risk assessments and thermal stress predictions for reef systems worldwide.",
    dataUsed: "Degree Heating Weeks (DHW), bleaching risk levels, thermal stress maps, recovery potential assessments.",
    icon: Database,
    color: "text-pink-400",
  },
  {
    name: "CMIP6",
    fullName: "Coupled Model Intercomparison Project Phase 6",
    url: "https://cmip6.ucar.edu",
    description: "The latest international climate model comparison project providing standardized future climate projections under different socioeconomic pathways (SSPs).",
    dataUsed: "Temperature projections, pH changes, dissolved oxygen changes under SSP1-2.6, SSP2-4.5, SSP3-7.0, SSP5-8.5 scenarios through 2100.",
    icon: Database,
    color: "text-yellow-400",
  },
  {
    name: "WorldClim",
    fullName: "WorldClim Global Climate Data",
    url: "https://worldclim.org",
    description: "High-resolution global climate layers used as environmental predictors in species distribution models.",
    dataUsed: "Temperature seasonality, precipitation patterns, elevation data, environmental niche modeling predictors.",
    icon: Database,
    color: "text-teal-400",
  },
  {
    name: "Copernicus Marine",
    fullName: "Copernicus Marine Environment Monitoring Service",
    url: "https://marine.copernicus.eu",
    description: "European Union's Earth observation program providing comprehensive data on the physical and biogeochemical state of the global ocean.",
    dataUsed: "Ocean reanalysis data, current conditions, biogeochemical variables, sea level, ocean color.",
    icon: Database,
    color: "text-indigo-400",
  },
];

export default function SourcesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Data Sources</h1>
        <p className="text-gray-400">
          AquaPredict integrates verified biodiversity and environmental data from leading global scientific institutions and open data platforms. All sources are publicly accessible and used in accordance with their data policies.
        </p>
      </motion.div>

      {/* Sources Grid */}
      <div className="space-y-4">
        {sources.map((source, i) => (
          <motion.div
            key={source.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card p-6"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <source.icon className={`h-6 w-6 ${source.color}`} />
                <div>
                  <h3 className="text-lg font-semibold text-white">{source.name}</h3>
                  <p className="text-xs text-gray-400">{source.fullName}</p>
                </div>
              </div>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-ocean-accent hover:underline"
              >
                Visit <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <p className="text-sm text-gray-300 leading-relaxed mb-3">{source.description}</p>

            <div className="p-3 bg-white/5 rounded-xl">
              <p className="text-xs text-gray-400 font-medium mb-1">Data Used in AquaPredict:</p>
              <p className="text-xs text-gray-300">{source.dataUsed}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Data Policy Note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 glass-card p-5 border border-glass-border"
      >
        <h3 className="text-sm font-semibold text-white mb-2">Data Usage & Attribution</h3>
        <p className="text-xs text-gray-400 leading-relaxed">
          All data sources are used in accordance with their respective open data policies and licensing terms. GBIF data is available under CC-BY/CC0 licenses. IUCN Red List data is used for conservation awareness. NOAA and Copernicus data are in the public domain. CMIP6 projections are available through the Earth System Grid Federation (ESGF). Species occurrence data should be cited according to the dataset-specific citation requirements listed on each platform.
        </p>
      </motion.div>
    </div>
  );
}