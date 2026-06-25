import { NextRequest, NextResponse } from "next/server";
import { track, AnalyticsEvent } from "@/lib/analytics";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body.event !== "string") {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }
    // Trust the client shape — the server normalises and emits
    track(body as AnalyticsEvent);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
