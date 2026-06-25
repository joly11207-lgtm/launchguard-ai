import { NextRequest, NextResponse } from "next/server";
import { runValidation } from "@/lib/engine/report-generator";
import { saveReport } from "@/lib/report-store";
import { ValidateInputSchema } from "@/lib/validation/input-schema";
import { getRateLimitInfo, incrementRateLimit, getClientIp } from "@/lib/rate-limit";
import { track } from "@/lib/analytics";

const VALIDATION_TIMEOUT_MS = 90_000; // 90 seconds

export async function POST(req: NextRequest) {
  // ── Rate limit check ──────────────────────────────────────────────────────
  const ip = getClientIp(req);
  const { isExceeded, remaining, limit } = getRateLimitInfo(ip);

  const rateLimitHeaders = {
    "X-RateLimit-Limit": String(limit),
    "X-RateLimit-Remaining": String(remaining),
  };

  if (isExceeded) {
    return NextResponse.json(
      { error: "Daily limit reached. You can run 3 free validations per day. Upgrade to Pro for unlimited access." },
      { status: 429, headers: rateLimitHeaders }
    );
  }

  // ── Input validation ──────────────────────────────────────────────────────
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = ValidateInputSchema.safeParse(body);
  if (!parsed.success) {
    const issues = parsed.error.issues;
    const firstError = issues[0];
    return NextResponse.json(
      { error: firstError?.message ?? "Invalid input", fields: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;

  // ── Track start ───────────────────────────────────────────────────────────
  track({ event: "validation_started", workflowId: input.workflowId, agentCount: input.selectedAgentIds.length });

  // ── Run validation with timeout ───────────────────────────────────────────
  const startTime = Date.now();

  try {
    const report = await Promise.race([
      runValidation(input),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("TIMEOUT")), VALIDATION_TIMEOUT_MS)
      ),
    ]);

    await saveReport(report);
    incrementRateLimit(ip);

    track({
      event: "validation_completed",
      workflowId: input.workflowId,
      score: report.overallScore,
      verdict: report.verdict,
      durationMs: Date.now() - startTime,
      mockMode: report.mockMode,
    });

    return NextResponse.json(report, { status: 200, headers: rateLimitHeaders });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);

    if (message === "TIMEOUT") {
      console.error("[validate] Validation timed out after", VALIDATION_TIMEOUT_MS, "ms");
      return NextResponse.json(
        { error: "Validation took too long and was cancelled. This can happen when external APIs are slow. Please try again." },
        { status: 504 }
      );
    }

    console.error("[validate] Validation error:", message);
    return NextResponse.json(
      { error: "Validation failed due to an internal error. Please try again." },
      { status: 500 }
    );
  }
}
