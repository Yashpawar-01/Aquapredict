"use client";

import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "stable";
  color?: "blue" | "green" | "orange" | "red" | "purple" | "cyan";
  delay?: number;
}

const colorMap = {
  blue: "from-blue-500/20 to-blue-600/5 text-blue-400",
  green: "from-emerald-500/20 to-emerald-600/5 text-emerald-400",
  orange: "from-orange-500/20 to-orange-600/5 text-orange-400",
  red: "from-red-500/20 to-red-600/5 text-red-400",
  purple: "from-purple-500/20 to-purple-600/5 text-purple-400",
  cyan: "from-cyan-500/20 to-cyan-600/5 text-cyan-400",
};

export function StatCard({ title, value, subtitle, icon: Icon, trend, color = "blue", delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass-card glass-card-hover p-5"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
        <div className={cn("p-2.5 rounded-xl bg-gradient-to-br", colorMap[color])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1">
          <span
            className={cn(
              "text-xs font-medium",
              trend === "up" && "text-emerald-400",
              trend === "down" && "text-red-400",
              trend === "stable" && "text-gray-400"
            )}
          >
            {trend === "up" && "↑"} {trend === "down" && "↓"} {trend === "stable" && "→"} {trend}
          </span>
        </div>
      )}
    </motion.div>
  );
}