import { NextRequest, NextResponse } from "next/server";
import { WaitlistSchema } from "@/lib/validation/input-schema";
import { track } from "@/lib/analytics";

// In-memory waitlist store (replaces with Supabase insert when DB is configured).
declare global {
  var __waitlistStore: Array<{ email: string; source?: string; createdAt: string }> | undefined;
}
if (!global.__waitlistStore) {
  global.__waitlistStore = [];
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const parsed = WaitlistSchema.safeParse(body);

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid input";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const { email, source } = parsed.data;

    // Deduplicate in-memory
    const existing = global.__waitlistStore!.find((e) => e.email === email);
    if (!existing) {
      global.__waitlistStore!.push({ email, source, createdAt: new Date().toISOString() });
    }

    track({ event: "email_captured", source: source ?? "waitlist" });

    return NextResponse.json({ ok: true, message: "You're on the list!" });
  } catch (err) {
    console.error("[waitlist] Error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  // Internal endpoint — returns count only (not emails)
  return NextResponse.json({ count: global.__waitlistStore?.length ?? 0 });
}
