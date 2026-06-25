import { ValidationInput, AgentResult, ValidationReport } from "@/types";
import { getAgent } from "@/lib/agents";
import { getWorkflow } from "@/lib/workflows";
import {
  computeOverallScore,
  computeVerdict,
  extractRisks,
  generateExecutiveSummary,
  aggregateRecommendations,
  generateNextActions,
} from "./scoring";
import { nanoid } from "@/lib/utils";

const AGENT_TIMEOUT_MS = 20_000; // 20 seconds per agent

const DISCLAIMER =
  "This report is for informational purposes only and does not constitute legal, financial, or business advice. " +
  "Trademark, patent, and domain results are based on automated searches and may not be complete or current. " +
  "Always consult qualified legal and business professionals before making decisions. " +
  "LaunchGuard AI assumes no liability for actions taken based on this report.";

async function runAgentSafely(
  agentId: string,
  input: ValidationInput
): Promise<AgentResult> {
  const start = Date.now();
  const agent = getAgent(agentId);

  if (!agent) {
    return {
      agentId,
      agentName: agentId,
      score: 0,
      status: "skipped",
      executionStatus: "failed",
      isMock: true,
      summary: `Agent "${agentId}" is not registered.`,
      evidence: [],
      risks: [],
      recommendations: [],
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
      error: "Agent not found in registry.",
    };
  }

  try {
    const result = await Promise.race([
      agent.run(input),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Agent timed out after ${AGENT_TIMEOUT_MS}ms`)), AGENT_TIMEOUT_MS)
      ),
    ]);
    return { ...result, executionStatus: "success" };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[engine] Agent "${agentId}" threw:`, message);
    return {
      agentId,
      agentName: agent.name,
      score: 0,
      status: "skipped",
      executionStatus: "failed",
      isMock: true,
      summary: `${agent.name} failed to execute. Results excluded from scoring.`,
      evidence: [],
      risks: [],
      recommendations: [`Re-run validation — ${agent.name} encountered an error.`],
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
      error: message,
    };
  }
}

export async function runValidation(input: ValidationInput): Promise<ValidationReport> {
  const startTime = new Date().toISOString();
  const workflow = getWorkflow(input.workflowId);

  // Run all agents in parallel; failures are isolated — one bad agent won't kill the report
  const agentResults: AgentResult[] = await Promise.all(
    input.selectedAgentIds.map((id) => runAgentSafely(id, input))
  );

  // Exclude failed agents from scoring so they don't drag down valid results
  const scorableResults = agentResults.filter((r) => r.executionStatus === "success");

  const overallScore = computeOverallScore(scorableResults.length ? scorableResults : agentResults);
  const verdict = computeVerdict(overallScore, scorableResults);
  const risks = extractRisks(agentResults);
  const executiveSummary = generateExecutiveSummary(overallScore, verdict, agentResults, input.productName);
  const recommendations = aggregateRecommendations(agentResults);
  const nextActions = generateNextActions(verdict, agentResults);
  const mockMode = agentResults.some((r) => r.isMock);

  return {
    id: nanoid(),
    input,
    workflowId: input.workflowId,
    workflowName: workflow?.name ?? "Custom Workflow",
    overallScore,
    verdict,
    executiveSummary,
    risks,
    agentResults,
    recommendations,
    nextActions,
    disclaimer: DISCLAIMER,
    mockMode,
    createdAt: startTime,
    completedAt: new Date().toISOString(),
  };
}
