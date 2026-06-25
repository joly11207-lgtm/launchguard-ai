import { ValidationReport } from "@/types";
import { dbSaveReport, dbGetReport } from "@/lib/integrations/supabase";
import { apiMode } from "@/lib/config/env";

// ── In-memory fallback (dev / no Supabase configured) ─────────────────────────
declare global {
  var __reportStore: Map<string, ValidationReport> | undefined;
}
if (!global.__reportStore) {
  global.__reportStore = new Map<string, ValidationReport>();
}
const memStore = global.__reportStore;

// ── Public interface — callers never know whether it's Supabase or memory ──────

export async function saveReport(report: ValidationReport): Promise<void> {
  // Always write to memory so the current request can read it back immediately
  memStore.set(report.id, report);

  // Fire-and-forget to Supabase when configured
  if (apiMode.supabase) {
    dbSaveReport(report).catch((err) =>
      console.error("[report-store] Supabase save failed:", err)
    );
  }
}

export async function getReport(id: string): Promise<ValidationReport | null> {
  // Check memory first (covers the just-created case)
  const cached = memStore.get(id);
  if (cached) return cached;

  // Fall through to Supabase for reports from previous server instances
  if (apiMode.supabase) {
    const fromDb = await dbGetReport(id);
    if (fromDb) {
      memStore.set(fromDb.id, fromDb); // warm cache
      return fromDb;
    }
  }

  return null;
}

export function getAllReportsFromMemory(): ValidationReport[] {
  return Array.from(memStore.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
