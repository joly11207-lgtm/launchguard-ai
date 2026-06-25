import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AgentStatus, Verdict } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function randomScore(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomDuration(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function nanoid(): string {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
}

export function verdictLabel(verdict: Verdict): string {
  switch (verdict) {
    case "ready": return "Ready to Proceed";
    case "caution": return "Proceed with Caution";
    case "high-risk": return "High Risk";
  }
}

export function verdictColor(verdict: Verdict): string {
  switch (verdict) {
    case "ready": return "text-emerald-400";
    case "caution": return "text-amber-400";
    case "high-risk": return "text-rose-400";
  }
}

export function verdictBg(verdict: Verdict): string {
  switch (verdict) {
    case "ready": return "bg-emerald-500/10 border-emerald-500/30";
    case "caution": return "bg-amber-500/10 border-amber-500/30";
    case "high-risk": return "bg-rose-500/10 border-rose-500/30";
  }
}

export function statusColor(status: AgentStatus): string {
  switch (status) {
    case "pass": return "text-emerald-400";
    case "warning": return "text-amber-400";
    case "fail": return "text-rose-400";
    case "pending": return "text-sky-400";
    case "skipped": return "text-zinc-500";
  }
}

export function statusBg(status: AgentStatus): string {
  switch (status) {
    case "pass": return "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
    case "warning": return "bg-amber-500/10 border-amber-500/30 text-amber-400";
    case "fail": return "bg-rose-500/10 border-rose-500/30 text-rose-400";
    case "pending": return "bg-sky-500/10 border-sky-500/30 text-sky-400";
    case "skipped": return "bg-zinc-800 border-zinc-700 text-zinc-500";
  }
}

export function scoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-amber-400";
  return "text-rose-400";
}

export function scoreRingColor(score: number): string {
  if (score >= 80) return "stroke-emerald-400";
  if (score >= 60) return "stroke-amber-400";
  return "stroke-rose-400";
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
