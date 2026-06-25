"use client";

import type { AnalyticsEvent } from "@/lib/analytics";

// Fire-and-forget — never throws, never blocks UI.
export function trackClient(event: AnalyticsEvent): void {
  fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  }).catch(() => {/* silent */});
}
