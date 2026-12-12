import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toString();
}

export function getIUCNColor(category: string): string {
  const colors: Record<string, string> = {
    LC: "#10b981",
    NT: "#84cc16",
    VU: "#f59e0b",
    EN: "#f97316",
    CR: "#ef4444",
    EW: "#7c2d12",
    EX: "#1c1917",
    DD: "#6b7280",
  };
  return colors[category] || "#6b7280";
}

export function getIUCNLabel(category: string): string {
  const labels: Record<string, string> = {
    LC: "Least Concern",
    NT: "Near Threatened",
    VU: "Vulnerable",
    EN: "Endangered",
    CR: "Critically Endangered",
    EW: "Extinct in the Wild",
    EX: "Extinct",
    DD: "Data Deficient",
  };
  return labels[category] || "Unknown";
}

export function getHabitatColor(habitat: string): string {
  const colors: Record<string, string> = {
    freshwater: "#3b82f6",
    marine: "#0ea5e9",
    deep_sea: "#1e3a5f",
    coral_reef: "#f97316",
    migratory: "#8b5cf6",
    polar: "#06b6d4",
  };
  return colors[habitat] || "#6b7280";
}

export function getHabitatLabel(habitat: string): string {
  const labels: Record<string, string> = {
    freshwater: "Freshwater",
    marine: "Marine",
    deep_sea: "Deep Sea",
    coral_reef: "Coral Reef",
    migratory: "Migratory",
    polar: "Polar",
  };
  return labels[habitat] || habitat;
}