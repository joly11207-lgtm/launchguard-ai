import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/config/env";
import type { ValidationReport } from "@/types";

let _client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) return null;
  if (!_client) {
    _client = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { persistSession: false },
    });
  }
  return _client;
}

export async function dbSaveReport(report: ValidationReport): Promise<boolean> {
  const db = getSupabaseClient();
  if (!db) return false;

  const { error } = await db.from("reports").upsert({
    id: report.id,
    workflow_id: report.workflowId,
    workflow_name: report.workflowName,
    product_name: report.input.productName ?? null,
    business_idea: report.input.businessIdea,
    target_market: report.input.targetMarket,
    target_audience: report.input.targetAudience,
    selected_agent_ids: report.input.selectedAgentIds,
    overall_score: report.overallScore,
    verdict: report.verdict,
    executive_summary: report.executiveSummary,
    recommendations: report.recommendations,
    next_actions: report.nextActions,
    disclaimer: report.disclaimer,
    raw_data: report,
    completed_at: report.completedAt,
  });

  return !error;
}

export async function dbGetReport(id: string): Promise<ValidationReport | null> {
  const db = getSupabaseClient();
  if (!db) return null;

  const { data, error } = await db
    .from("reports")
    .select("raw_data")
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return data.raw_data as ValidationReport;
}
