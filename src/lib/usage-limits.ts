// Client-side usage tracking via localStorage.
// Free tier: 3 reports/day. Resets at midnight.

const STORAGE_KEY = "lg_usage";

interface UsageData {
  date: string; // YYYY-MM-DD
  count: number;
}

const FREE_LIMIT = 3;

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function readUsage(): UsageData {
  if (typeof window === "undefined") return { date: today(), count: 0 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { date: today(), count: 0 };
    const parsed = JSON.parse(raw) as UsageData;
    // Reset if it's a new day
    if (parsed.date !== today()) return { date: today(), count: 0 };
    return parsed;
  } catch {
    return { date: today(), count: 0 };
  }
}

function writeUsage(data: UsageData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getUsageCount(): number {
  return readUsage().count;
}

export function getRemainingReports(): number {
  return Math.max(0, FREE_LIMIT - getUsageCount());
}

export function hasReachedLimit(): boolean {
  return getUsageCount() >= FREE_LIMIT;
}

export function incrementUsage(): void {
  const data = readUsage();
  writeUsage({ ...data, count: data.count + 1 });
}

export const PLAN_LIMITS = {
  free: { daily: 3, label: "Free", badge: "3/day" },
  pro: { daily: Infinity, label: "Pro", badge: "Unlimited" },
  payPerReport: { daily: 1, label: "Pay-per-report", badge: "1 deep report" },
  agency: { daily: Infinity, label: "Agency", badge: "Unlimited" },
} as const;
