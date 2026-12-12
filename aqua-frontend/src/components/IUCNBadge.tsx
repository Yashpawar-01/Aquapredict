"use client";

import { cn } from "@/lib/utils";
import { getIUCNColor, getIUCNLabel } from "@/lib/utils";
import { IUCNCategory } from "@/lib/types";

interface IUCNBadgeProps {
  category: IUCNCategory;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function IUCNBadge({ category, size = "sm", showLabel = false }: IUCNBadgeProps) {
  const color = getIUCNColor(category);
  const label = getIUCNLabel(category);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium",
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-3 py-1 text-sm",
        size === "lg" && "px-4 py-1.5 text-base"
      )}
      style={{ backgroundColor: `${color}20`, color: color, border: `1px solid ${color}40` }}
    >
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      {category}
      {showLabel && <span className="hidden sm:inline">- {label}</span>}
    </span>
  );
}