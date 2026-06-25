import { AgentResult, Verdict, RiskItem } from "@/types";
import { AGENTS } from "@/lib/agents";

export function computeOverallScore(results: AgentResult[]): number {
  if (results.length === 0) return 0;

  let totalWeight = 0;
  let weightedSum = 0;

  for (const result of results) {
    const agent = AGENTS[result.agentId];
    const weight = agent?.weight ?? 10;
    weightedSum += result.score * weight;
    totalWeight += weight;
  }

  return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
}

export function computeVerdict(score: number, results: AgentResult[]): Verdict {
  // Check veto power agents
  for (const result of results) {
    const agent = AGENTS[result.agentId];
    if (agent?.hasVetoPower && result.status === "fail") {
      // Veto: cannot be "ready" regardless of score
      if (score >= 80) return "caution";
    }
  }

  if (score >= 80) return "ready";
  if (score >= 60) return "caution";
  return "high-risk";
}

export function extractRisks(results: AgentResult[]): RiskItem[] {
  const risks: RiskItem[] = [];

  for (const result of results) {
    for (const risk of result.risks) {
      if (!risk) continue;
      risks.push({
        severity: result.status === "fail" ? "high" : result.status === "warning" ? "medium" : "low",
        category: result.agentName,
        description: risk,
        agentId: result.agentId,
      });
    }
  }

  return risks.sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.severity] - order[b.severity];
  });
}

export function generateExecutiveSummary(
  score: number,
  verdict: Verdict,
  results: AgentResult[],
  productName?: string
): string {
  const name = productName || "your business idea";
  const passCount = results.filter((r) => r.status === "pass").length;
  const warnCount = results.filter((r) => r.status === "warning").length;
  const failCount = results.filter((r) => r.status === "fail").length;

  if (verdict === "ready") {
    return `"${name}" scores ${score}/100 and is cleared for launch across ${passCount} of ${results.length} validation dimensions. ${warnCount > 0 ? `${warnCount} area(s) require attention but are not blocking.` : "No significant issues were detected."} The validation indicates strong market viability and a favorable launch window.`;
  } else if (verdict === "caution") {
    return `"${name}" scores ${score}/100. While ${passCount} validation checks passed, ${warnCount + failCount} area(s) require resolution before launch. ${failCount > 0 ? `${failCount} critical issue(s) were flagged that could impact your business significantly.` : "The identified risks are manageable with proper mitigation strategies."} Proceed with caution and address the highlighted recommendations.`;
  } else {
    return `"${name}" scores ${score}/100 and faces ${failCount} critical issue(s) across ${results.length} validation checks. ${failCount > 0 ? "High-severity risks were detected that could jeopardize the business." : "Multiple warning signs indicate significant market and legal challenges."} We strongly recommend addressing the critical issues before committing significant resources to this venture.`;
  }
}

export function aggregateRecommendations(results: AgentResult[]): string[] {
  const all: string[] = [];
  for (const result of results) {
    all.push(...result.recommendations);
  }
  // Deduplicate and limit
  return [...new Set(all)].slice(0, 10);
}

export function generateNextActions(verdict: Verdict, results: AgentResult[]): string[] {
  const failedAgents = results.filter((r) => r.status === "fail").map((r) => r.agentName);
  const warningAgents = results.filter((r) => r.status === "warning").map((r) => r.agentName);

  if (verdict === "ready") {
    return [
      "File trademark application in your primary markets within 30 days",
      "Register all available domains and social handles immediately",
      "Build your MVP and target initial beta users",
      "Set up analytics and tracking before public launch",
      "Create a launch checklist and marketing calendar",
    ];
  } else if (verdict === "caution") {
    return [
      ...(failedAgents.length > 0 ? [`Resolve critical issues in: ${failedAgents.join(", ")}`] : []),
      ...(warningAgents.length > 0 ? [`Review warnings from: ${warningAgents.join(", ")}`] : []),
      "Consult with a legal professional about IP risks before launch",
      "Validate market demand with customer interviews (10-20 target users)",
      "Build a waitlist to test interest before full product development",
    ];
  } else {
    return [
      ...(failedAgents.length > 0 ? [`URGENT: Address critical failures in: ${failedAgents.join(", ")}`] : []),
      "Do NOT launch until critical trademark/patent issues are resolved",
      "Consider pivoting the product name or core value proposition",
      "Engage specialized legal counsel for IP review",
      "Re-run validation after addressing major blockers",
    ];
  }
}
