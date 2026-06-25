import { NextResponse } from "next/server";
import { apiMode } from "@/lib/config/env";

export interface ApiStatus {
  github: "live" | "mock";
  search: "live" | "mock";
  domain: "live" | "mock";
  storage: "supabase" | "memory";
  trademark: "live" | "mock";
  patent: "live" | "mock";
}

export async function GET() {
  const status: ApiStatus = {
    github: apiMode.github ? "live" : "mock",
    search: apiMode.serper ? "live" : "mock",
    domain: apiMode.domain ? "live" : "mock",
    storage: apiMode.supabase ? "supabase" : "memory",
    trademark: apiMode.serper ? "live" : "mock",
    patent: apiMode.serper ? "live" : "mock",
  };
  return NextResponse.json(status);
}
