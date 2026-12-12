"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Fish, Waves, Globe, Database } from "lucide-react";

export function Footer() {
  // Resolved after mount to avoid unstable prerender values in client components
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    const id = setTimeout(() => setYear(new Date().getFullYear()), 0);
    return () => clearTimeout(id);
  }, []);

  return (
    <footer className="border-t border-glass-border mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <Fish className="h-6 w-6 text-ocean-accent" />
              <span className="text-lg font-bold bg-gradient-to-r from-ocean-accent to-ocean-turquoise bg-clip-text text-transparent">
                AquaPredict
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              AI-powered global fish biodiversity monitoring and climate impact prediction platform.
              Advancing marine conservation through science and technology.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Platform</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/dashboard" className="hover:text-ocean-accent transition-colors">Dashboard</Link></li>
              <li><Link href="/map" className="hover:text-ocean-accent transition-colors">Global Fish Map</Link></li>
              <li><Link href="/explorer" className="hover:text-ocean-accent transition-colors">Species Explorer</Link></li>
              <li><Link href="/monitoring" className="hover:text-ocean-accent transition-colors">Environment Monitor</Link></li>
              <li><Link href="/simulator" className="hover:text-ocean-accent transition-colors">Ocean Simulator</Link></li>
            </ul>
          </div>

          {/* Science */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Science</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/predictions" className="hover:text-ocean-accent transition-colors">AI Predictions</Link></li>
              <li><Link href="/conservation" className="hover:text-ocean-accent transition-colors">Conservation Actions</Link></li>
              <li><Link href="/sources" className="hover:text-ocean-accent transition-colors">Data Sources</Link></li>
              <li><Link href="/about" className="hover:text-ocean-accent transition-colors">Methodology</Link></li>
            </ul>
          </div>

          {/* Data Attribution */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Data Sources</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-1.5"><Database className="h-3.5 w-3.5" /> GBIF</li>
              <li className="flex items-center gap-1.5"><Database className="h-3.5 w-3.5" /> IUCN Red List</li>
              <li className="flex items-center gap-1.5"><Database className="h-3.5 w-3.5" /> FishBase</li>
              <li className="flex items-center gap-1.5"><Database className="h-3.5 w-3.5" /> NOAA / Copernicus</li>
              <li className="flex items-center gap-1.5"><Database className="h-3.5 w-3.5" /> OBIS</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-glass-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-500">
            &copy; {year ?? ""} AquaPredict. Data sourced from GBIF, IUCN Red List, FishBase, NOAA, and Copernicus Marine Service.
            All projections are modeled scenarios, not predictions of certainty.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" /> Open Data
            </span>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Waves className="h-3.5 w-3.5" /> CMIP6 Projections
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}