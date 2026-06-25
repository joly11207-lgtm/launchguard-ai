// Anonymous in-memory rate limiter.
// Keyed by IP. Resets at midnight UTC (daily window).
// 3 reports per IP per day on the free tier.

declare global {
  var __rateLimitStore: Map<string, { date: string; count: number }> | undefined;
}
if (!global.__rateLimitStore) {
  global.__rateLimitStore = new Map();
}
const store = global.__rateLimitStore;

const DAILY_LIMIT = 3;

function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

function getKey(ip: string): string {
  return `${ip}:${todayUTC()}`;
}

export function getRateLimitInfo(ip: string): { remaining: number; limit: number; isExceeded: boolean } {
  const key = getKey(ip);
  const entry = store.get(key);
  const count = entry?.date === todayUTC() ? entry.count : 0;
  const remaining = Math.max(0, DAILY_LIMIT - count);
  return { remaining, limit: DAILY_LIMIT, isExceeded: count >= DAILY_LIMIT };
}

export function incrementRateLimit(ip: string): void {
  const key = getKey(ip);
  const today = todayUTC();
  const entry = store.get(key);
  if (entry?.date === today) {
    entry.count += 1;
  } else {
    store.set(key, { date: today, count: 1 });
  }
}

export function getClientIp(req: Request): string {
  const forwarded = (req.headers as Headers).get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "anonymous";
}
