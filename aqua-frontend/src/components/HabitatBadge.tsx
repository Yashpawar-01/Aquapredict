"use client";

import { cn } from "@/lib/utils";
import { getHabitatColor, getHabitatLabel } from "@/lib/utils";
import { HabitatType } from "@/lib/types";

interface HabitatBadgeProps {
  habitat: HabitatType;
  size?: "sm" | "md";
}

export function HabitatBadge({ habitat, size = "sm" }: HabitatBadgeProps) {
  const color = getHabitatColor(habitat);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-3 py-1 text-sm"
      )}
      style={{ backgroundColor: `${color}20`, color: color, border: `1px solid ${color}40` }}
    >
      {getHabitatLabel(habitat)}
    </span>
  );
}