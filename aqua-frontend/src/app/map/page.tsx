"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, Map as MLMap } from "maplibre-gl";
import { motion } from "framer-motion";
import { Filter, X } from "lucide-react";
import { fishSpecies } from "@/data/species";
import { occurrenceData } from "@/data/occurrences";
import { biodiversityHotspots } from "@/data/environment";
import { getIUCNColor, getIUCNLabel, getHabitatLabel } from "@/lib/utils";
import { apiClient } from "@/lib/api";
import { ApiDataNotice, useApiResource } from "@/lib/api-state";
import { toFishSpeciesList, toOccurrencePoints } from "@/lib/species";

const habitatFilters = [
  { id: "all", label: "All Species" },
  { id: "freshwater", label: "Freshwater" },
  { id: "marine", label: "Marine" },
  { id: "deep_sea", label: "Deep Sea" },
  { id: "coral_reef", label: "Coral Reef" },
  { id: "migratory", label: "Migratory" },
  { id: "polar", label: "Polar" },
];

const iucnFilters = [
  { id: "all", label: "All Status" },
  { id: "LC", label: "Least Concern" },
  { id: "NT", label: "Near Threatened" },
  { id: "VU", label: "Vulnerable" },
  { id: "EN", label: "Endangered" },
  { id: "CR", label: "Critically Endangered" },
];

export default function MapPage() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const mapLoaded = useRef(false);
  const [activeHabitat, setActiveHabitat] = useState("all");
  const [activeIUCN, setActiveIUCN] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const loadSpecies = useCallback(async (signal: AbortSignal) => {
    const response = await apiClient.species.list(
      { page: 1, page_size: 100 },
      { signal },
    );
    return toFishSpeciesList(response.items);
  }, []);
  const loadOccurrences = useCallback(async (signal: AbortSignal) => {
    const response = await apiClient.occurrences.list(
      { page: 1, page_size: 1000 },
      { signal },
    );
    return toOccurrencePoints(response.items);
  }, []);
  const speciesResource = useApiResource("map-species", fishSpecies, loadSpecies);
  const occurrenceResource = useApiResource("map-occurrences", occurrenceData, loadOccurrences);
  const species = speciesResource.data;
  const filteredOccurrences = useMemo(
    () => occurrenceResource.data.filter((occ) => {
      const item = species.find((candidate) => candidate.id === occ.species_id);
      if (!item) return false;
      if (activeHabitat !== "all" && item.habitat_type !== activeHabitat) return false;
      if (activeIUCN !== "all" && item.iucn_category !== activeIUCN) return false;
      return true;
    }),
    [activeHabitat, activeIUCN, occurrenceResource.data, species],
  );

  // Layer builders are stored in refs so the init effect can call them
  // without referencing values declared later in the component body.
  const addOccurrenceLayersRef = useRef<() => void>(() => {});
  const addHotspotLayersRef = useRef<() => void>(() => {});

  const initMap = useCallback(() => {
    if (!mapContainer.current || map.current) return;

    maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
    mapLoaded.current = false;
    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: "https://tiles.openfreemap.org/styles/dark",
      center: [20, 5],
      zoom: 2.5,
      attributionControl: false,
    });

    map.current.addControl(new maplibregl.NavigationControl(), "top-right");
    map.current.addControl(
      new maplibregl.ScaleControl({ maxWidth: 200, unit: "metric" }),
      "bottom-left"
    );

    map.current.on("load", () => {
      mapLoaded.current = true;
      addOccurrenceLayersRef.current();
      addHotspotLayersRef.current();
    });

  }, []);

  const addOccurrenceLayers = useCallback(() => {
    if (!map.current) return;

    const geojson = {
      type: "FeatureCollection" as const,
      features: filteredOccurrences.map((occ) => {
        const speciesItem = species.find((s) => s.id === occ.species_id)!;
        return {
          type: "Feature" as const,
          geometry: {
            type: "Point" as const,
            coordinates: [occ.longitude, occ.latitude],
          },
          properties: {
            id: occ.id,
            species_id: occ.species_id,
            common_name: speciesItem.common_name,
            scientific_name: speciesItem.scientific_name,
            iucn_category: speciesItem.iucn_category,
            habitat_type: speciesItem.habitat_type,
            color: getIUCNColor(speciesItem.iucn_category),
            quantity: occ.organism_quantity,
            source: occ.source,
          },
        };
      }),
    };

    const existingSource = map.current.getSource("occurrences") as GeoJSONSource | undefined;
    if (existingSource) {
      existingSource.setData(geojson);
      return;
    }

    map.current.addSource("occurrences", {
      type: "geojson",
      data: geojson,
    });

    map.current.addLayer({
      id: "occurrences-circle",
      type: "circle",
      source: "occurrences",
      paint: {
        "circle-radius": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2, 4,
          5, 8,
          8, 14,
        ],
        "circle-color": ["get", "color"],
        "circle-opacity": 0.8,
        "circle-stroke-width": 1.5,
        "circle-stroke-color": "rgba(255,255,255,0.3)",
      },
    });

    // Click handler for popups
    map.current.on("click", "occurrences-circle", (e) => {
      const features = map.current!.queryRenderedFeatures(e.point, {
        layers: ["occurrences-circle"],
      });
      if (!features.length) return;

      const props = features[0].properties as Record<string, unknown>;
      const speciesItem = species.find((s) => s.id === props.species_id);
      if (!speciesItem) return;

      new maplibregl.Popup({ offset: 25, maxWidth: "320px" })
        .setLngLat(e.lngLat)
        .setHTML(`
          <div style="padding: 12px; font-family: system-ui; min-width: 260px;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
              <span style="font-size: 20px;">🐟</span>
              <div>
                <div style="font-weight: 700; font-size: 14px; color: #fff;">${speciesItem.common_name}</div>
                <div style="font-size: 12px; color: #9ca3af; font-style: italic;">${speciesItem.scientific_name}</div>
              </div>
            </div>
            <div style="display: flex; gap: 6px; margin-bottom: 8px; flex-wrap: wrap;">
              <span style="background: ${getIUCNColor(speciesItem.iucn_category)}20; color: ${getIUCNColor(speciesItem.iucn_category)}; padding: 2px 8px; border-radius: 12px; font-size: 11px; border: 1px solid ${getIUCNColor(speciesItem.iucn_category)}40;">${speciesItem.iucn_category} - ${getIUCNLabel(speciesItem.iucn_category)}</span>
              <span style="background: rgba(14,165,233,0.15); color: #38bdf8; padding: 2px 8px; border-radius: 12px; font-size: 11px;">${getHabitatLabel(speciesItem.habitat_type)}</span>
            </div>
            <div style="font-size: 12px; color: #d1d5db; margin-bottom: 6px;">
              <strong style="color: #9ca3af;">Distribution:</strong> ${speciesItem.distribution.substring(0, 100)}${speciesItem.distribution.length > 100 ? "..." : ""}
            </div>
            <div style="font-size: 11px; color: #6b7280;">
              Records: ${props.quantity} | Source: ${props.source}
            </div>
            <a href="/species/${speciesItem.id}" style="display: inline-block; margin-top: 8px; padding: 4px 12px; background: #0ea5e9; color: white; border-radius: 6px; font-size: 12px; text-decoration: none;">View Full Profile →</a>
          </div>
        `)
        .addTo(map.current!);
    });

    // Hover cursor
    map.current.on("mouseenter", "occurrences-circle", () => {
      map.current!.getCanvas().style.cursor = "pointer";
    });
    map.current.on("mouseleave", "occurrences-circle", () => {
      map.current!.getCanvas().style.cursor = "";
    });
  }, [filteredOccurrences, species]);

  const addHotspotLayers = useCallback(() => {
    if (!map.current) return;

    if (map.current.getSource("hotspots")) {
      map.current.removeLayer("hotspots-fill");
      map.current.removeLayer("hotspots-outline");
      map.current.removeSource("hotspots");
    }

    const geojson = {
      type: "FeatureCollection" as const,
      features: biodiversityHotspots.map((hotspot) => ({
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: [hotspot.coordinates.lng, hotspot.coordinates.lat],
        },
        properties: {
          name: hotspot.name,
          type: hotspot.type,
          species_richness: hotspot.species_richness,
          threat_level: hotspot.threat_level,
        },
      })),
    };

    map.current.addSource("hotspots", {
      type: "geojson",
      data: geojson,
    });

    map.current.addLayer({
      id: "hotspots-fill",
      type: "circle",
      source: "hotspots",
      paint: {
        "circle-radius": [
          "interpolate",
          ["linear"],
          ["get", "species_richness"],
          400, 15,
          1500, 30,
          3000, 45,
        ],
        "circle-color": [
          "case",
          ["==", ["get", "threat_level"], "critical"], "#ef4444",
          ["==", ["get", "threat_level"], "high"], "#f97316",
          ["==", ["get", "threat_level"], "moderate"], "#f59e0b",
          "#10b981",
        ],
        "circle-opacity": 0.15,
      },
    });

    map.current.addLayer({
      id: "hotspots-outline",
      type: "circle",
      source: "hotspots",
      paint: {
        "circle-radius": [
          "interpolate",
          ["linear"],
          ["get", "species_richness"],
          400, 15,
          1500, 30,
          3000, 45,
        ],
        "circle-color": "transparent",
        "circle-stroke-width": 2,
        "circle-stroke-color": [
          "case",
          ["==", ["get", "threat_level"], "critical"], "#ef4444",
          ["==", ["get", "threat_level"], "high"], "#f97316",
          ["==", ["get", "threat_level"], "moderate"], "#f59e0b",
          "#10b981",
        ],
        "circle-stroke-opacity": 0.6,
      },
    });
  }, []);

  useEffect(() => {
    addOccurrenceLayersRef.current = addOccurrenceLayers;
    addHotspotLayersRef.current = addHotspotLayers;
  }, [addOccurrenceLayers, addHotspotLayers]);

  useEffect(() => {
    initMap();
    return () => {
      map.current?.remove();
      map.current = null;
      mapLoaded.current = false;
    };
  }, [initMap]);

  // Update layers when filters change
  useEffect(() => {
    if (mapLoaded.current && map.current) {
      addOccurrenceLayers();
    }
  }, [addOccurrenceLayers]);

  return (
    <div className="relative h-[calc(100vh-4rem)]">
      {/* Map Container */}
      <div ref={mapContainer} className="absolute inset-0 h-full w-full" />
      <div className="absolute top-4 right-4 z-10 glass-card px-3 py-2 space-y-1">
        <ApiDataNotice status={speciesResource.status} error={speciesResource.error} resource="species" />
        <ApiDataNotice status={occurrenceResource.status} error={occurrenceResource.error} resource="occurrences" />
        <p className="text-xs text-gray-600">Biodiversity hotspot overlays remain sample data; no backend endpoint exists yet.</p>
      </div>

      {/* Filter Toggle Button */}
      <button
        onClick={() => setShowFilters(!showFilters)}
        className="absolute top-4 left-4 z-10 flex items-center gap-2 px-4 py-2.5 glass-card text-white text-sm font-medium hover:bg-white/10 transition-all"
      >
        <Filter className="h-4 w-4" />
        Filters
        {(activeHabitat !== "all" || activeIUCN !== "all") && (
          <span className="w-2 h-2 bg-ocean-accent rounded-full" />
        )}
      </button>

      {/* Filter Panel */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute top-16 left-4 z-10 glass-card p-4 w-64 max-h-[70vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">Map Filters</h3>
            <button onClick={() => setShowFilters(false)} className="text-gray-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Habitat Filter */}
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Habitat Type</p>
            <div className="space-y-1">
              {habitatFilters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveHabitat(f.id)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-all ${
                    activeHabitat === f.id
                      ? "bg-ocean-accent/20 text-ocean-accent"
                      : "text-gray-300 hover:bg-white/5"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* IUCN Filter */}
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Conservation Status</p>
            <div className="space-y-1">
              {iucnFilters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveIUCN(f.id)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-all ${
                    activeIUCN === f.id
                      ? "bg-ocean-accent/20 text-ocean-accent"
                      : "text-gray-300 hover:bg-white/5"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="pt-3 border-t border-glass-border">
            <p className="text-xs text-gray-400">
              Showing <span className="text-ocean-accent font-medium">{filteredOccurrences.length}</span> occurrence records
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {biodiversityHotspots.length} biodiversity hotspots displayed
            </p>
          </div>
        </motion.div>
      )}

      {/* Legend */}
      <div className="absolute bottom-8 right-4 z-10 glass-card p-3">
        <p className="text-xs text-gray-400 mb-2 font-medium">IUCN Status</p>
        <div className="space-y-1">
          {["LC", "NT", "VU", "EN", "CR"].map((cat) => (
            <div key={cat} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getIUCNColor(cat) }} />
              <span className="text-xs text-gray-300">{cat} - {getIUCNLabel(cat)}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 pt-2 border-t border-glass-border">
          <p className="text-xs text-gray-400 mb-1">Hotspot Size = Species Richness</p>
          <p className="text-xs text-gray-500">Ring Color = Threat Level</p>
        </div>
      </div>

      {/* Data Attribution */}
      <div className="absolute bottom-2 left-2 z-10 text-xs text-gray-500 bg-black/50 px-2 py-1 rounded">
        Data: GBIF, OBIS, IUCN Red List | Map: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap contributors</a>
      </div>
    </div>
  );
}