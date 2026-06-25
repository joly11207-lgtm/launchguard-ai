// Lightweight internal analytics wrapper.
// Logs structured events to stdout in production (ingest with a log drain).
// Swap `emit` for a real analytics provider (PostHog, Mixpanel, Segment) without
// touching call sites.

export type AnalyticsEvent =
  | { event: "workflow_selected"; workflowId: string; workflowName: string }
  | { event: "validation_started"; workflowId: string; agentCount: number }
  | { event: "validation_completed"; workflowId: string; score: number; verdict: string; durationMs: number; mockMode: boolean }
  | { event: "report_exported"; format: "markdown" | "json" | "print" | "link"; reportId: string }
  | { event: "email_captured"; source: string };

function emit(payload: AnalyticsEvent & { timestamp: string }): void {
  // In development just log; in production a log drain / analytics ingest picks this up.
  if (process.env.NODE_ENV !== "test") {
    console.log("[analytics]", JSON.stringify(payload));
  }
}

export function track(event: AnalyticsEvent): void {
  emit({ ...event, timestamp: new Date().toISOString() });
}
