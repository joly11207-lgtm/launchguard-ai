import { AgentDefinition, AgentResult, ValidationInput } from "@/types";
import { sleep, randomScore, randomDuration } from "@/lib/utils";

export const languageRiskAgent: AgentDefinition = {
  id: "language-risk",
  name: "Language Risk Agent",
  description: "Checks brand name for negative or offensive meanings across key markets and languages.",
  icon: "🌍",
  category: "brand",
  weight: 8,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    await sleep(randomDuration(600, 1400));
    const name = input.productName || input.businessIdea.split(" ")[0];
    const score = randomScore(65, 98);
    const status = score >= 80 ? "pass" : score >= 60 ? "warning" : "fail";
    const hasIssue = score < 80;

    const languageChecks = [
      { language: "Spanish", region: "Latin America & Spain", result: hasIssue && Math.random() > 0.7 ? "⚠ Informal slang connotation detected" : "✓ Clear", risk: hasIssue && Math.random() > 0.7 ? "medium" : "low" },
      { language: "French", region: "France & Canada", result: "✓ Clear", risk: "low" },
      { language: "German", region: "Germany, Austria, Switzerland", result: "✓ Clear", risk: "low" },
      { language: "Mandarin", region: "China", result: hasIssue && Math.random() > 0.5 ? "⚠ Phonetic similarity to negative term" : "✓ Clear", risk: hasIssue && Math.random() > 0.5 ? "medium" : "low" },
      { language: "Arabic", region: "Middle East & North Africa", result: "✓ Clear", risk: "low" },
      { language: "Portuguese", region: "Brazil & Portugal", result: "✓ Clear", risk: "low" },
      { language: "Japanese", region: "Japan", result: "✓ Clear", risk: "low" },
    ];

    const issues = languageChecks.filter((l) => l.risk !== "low");

    return {
      agentId: "language-risk",
      agentName: "Language Risk Agent",
      score,
      status,
      executionStatus: "success",
      isMock: true,
      summary: issues.length === 0
        ? `"${name}" has no negative meanings detected across ${languageChecks.length} major languages and cultural contexts.`
        : `"${name}" has ${issues.length} potential language risk(s) in ${issues.map((i) => i.language).join(", ")}. Review before global launch.`,
      evidence: languageChecks.map((l) => ({
        title: `${l.language} — ${l.region}`,
        source: "Cultural Linguistics Database (Mock)",
        snippet: l.result,
        relevance: l.risk === "low" ? ("low" as const) : ("high" as const),
      })),
      risks: [
        ...issues.map((i) => `${i.language} (${i.region}): ${i.result.replace("⚠ ", "")}`),
        ...(issues.length > 0 ? ["Global marketing campaigns may require localized alternatives in affected regions"] : []),
      ],
      recommendations: [
        issues.length === 0 ? `"${name}" is globally safe — excellent for international expansion` : `Consult native speakers in ${issues.map((i) => i.region).join(", ")} before launch`,
        "Commission professional linguistic and cultural review before global campaign spend",
        "Test the name with focus groups in your primary target markets",
        "Register regional domain variants to manage brand perception",
      ],
      metadata: { languageChecks, issuesFound: issues.length, marketsClear: languageChecks.length - issues.length },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
