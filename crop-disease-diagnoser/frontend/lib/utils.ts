import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  if (!dateString) return "";
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return dateString;
  }
}

export function getSeverityBadgeColor(severity: string) {
  switch (severity?.toLowerCase()) {
    case "high":
    case "severe":
      return "bg-red-500/10 text-red-500 border-red-500/30";
    case "moderate":
      return "bg-amber-500/10 text-amber-500 border-amber-500/30";
    case "low":
      return "bg-yellow-500/10 text-yellow-500 border-yellow-500/30";
    case "none":
    case "healthy":
      return "bg-emerald-500/10 text-emerald-500 border-emerald-500/30";
    default:
      return "bg-slate-500/10 text-slate-400 border-slate-500/30";
  }
}
