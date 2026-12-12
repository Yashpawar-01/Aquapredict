"use client";

import { useCallback } from "react";
import { motion } from "framer-motion";
import { Fish, Waves, Globe, ArrowRight, BarChart3, Shield, Brain } from "lucide-react";
import Link from "next/link";
import { fishSpecies } from "@/data/species";
import { biodiversityHotspots } from "@/data/environment";
import { ApiDataNotice, useApiResource } from "@/lib/api-state";
import { apiClient } from "@/lib/api";
import { toFishSpeciesList } from "@/lib/species";

export default function LandingPage() {
  const loadSpecies = useCallback(async (signal: AbortSignal) => {
    const response = await apiClient.species.list(
      { page: 1, page_size: 100 },
      { signal },
    );
    return toFishSpeciesList(response.items);
  }, []);
  const speciesResource = useApiResource("landing-species", fishSpecies, loadSpecies);
  const species = speciesResource.data;
  const totalSpecies = species.length;
  const threatened = species.filter((s) => ["VU", "EN", "CR"].includes(s.iucn_category)).length;
  const hotspots = biodiversityHotspots.length;

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-4">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-ocean-accent/5 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-ocean-turquoise/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "3s" }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-ocean-accent/3 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center justify-center gap-3 mb-6">
              <Fish className="h-12 w-12 text-ocean-accent" />
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-ocean-accent via-ocean-turquoise to-ocean-surface bg-clip-text text-transparent">
                AquaPredict
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-gray-300 mb-4 font-light">
              AI-Powered Global Fish Biodiversity & Extinction Risk Prediction
            </p>
            <p className="text-base md:text-lg text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
              Monitor freshwater and marine fish biodiversity worldwide, visualize species distribution on an
              interactive global map, analyze changing aquatic environments, and predict future habitat suitability
              using machine learning and CMIP6 climate projections.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/dashboard"
              className="group flex items-center gap-2 px-6 py-3 bg-ocean-accent hover:bg-ocean-accent/80 text-white rounded-xl font-medium transition-all shadow-lg shadow-ocean-accent/25"
            >
              Explore Dashboard
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/map"
              className="flex items-center gap-2 px-6 py-3 glass-card hover:bg-white/5 text-white rounded-xl font-medium transition-all"
            >
              <Globe className="h-4 w-4" />
              Interactive Map
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto"
          >
            <div className="text-center">
              <p className="text-3xl font-bold text-ocean-accent">{totalSpecies}</p>
              <p className="text-xs text-gray-400 mt-1">Species Tracked</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-coral">{threatened}</p>
              <p className="text-xs text-gray-400 mt-1">Threatened</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-conservation">{hotspots}</p>
              <p className="text-xs text-gray-400 mt-1">Hotspots</p>
            </div>
          </motion.div>
          <div className="mt-4 flex flex-col items-center gap-1">
            <ApiDataNotice
              status={speciesResource.status}
              error={speciesResource.error}
              resource="species"
            />
            <p className="text-xs text-gray-600">
              Hotspot totals are sample data; the backend has no hotspot endpoint yet.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-center text-white mb-12"
          >
            Platform Capabilities
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Globe,
                title: "Interactive Global Map",
                description: "Explore fish occurrence data, habitat ranges, and biodiversity hotspots on a MapLibre-powered world map with real-time filters.",
                href: "/map",
                color: "text-blue-400",
              },
              {
                icon: BarChart3,
                title: "Environmental Intelligence",
                description: "Monitor sea surface temperature, ocean acidification, dissolved oxygen, and coral health with interactive charts and trends.",
                href: "/monitoring",
                color: "text-cyan-400",
              },
              {
                icon: Brain,
                title: "AI Habitat Prediction",
                description: "Machine learning models estimate current and future habitat suitability using ensemble methods and spatial cross-validation.",
                href: "/predictions",
                color: "text-purple-400",
              },
              {
                icon: Waves,
                title: "Future Ocean Simulator",
                description: "Visualize climate change impacts on fish habitats under CMIP6 scenarios (SSP1-2.6 to SSP5-8.5) for 2030-2100.",
                href: "/simulator",
                color: "text-ocean-turquoise",
              },
              {
                icon: Shield,
                title: "Conservation Actions",
                description: "AI-generated, species-specific conservation recommendations based on environmental threats and population data.",
                href: "/conservation",
                color: "text-emerald-400",
              },
              {
                icon: Fish,
                title: "Species Explorer",
                description: "Comprehensive fish profiles with taxonomy, habitat requirements, distribution, threats, and conservation status.",
                href: "/explorer",
                color: "text-orange-400",
              },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={feature.href} className="block glass-card glass-card-hover p-6 h-full">
                  <feature.icon className={`h-8 w-8 mb-4 ${feature.color}`} />
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{feature.description}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Data Sources Section */}
      <section className="py-16 px-4 border-t border-glass-border">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Built on Open Scientific Data</h2>
          <p className="text-gray-400 mb-8">
            AquaPredict integrates verified biodiversity and environmental data from leading global scientific
            institutions and open data platforms.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {["GBIF", "IUCN Red List", "FishBase", "NOAA", "Copernicus Marine", "OBIS", "WorldClim", "CMIP6"].map((source) => (
              <span key={source} className="px-4 py-2 glass-card text-sm text-gray-300">
                {source}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
