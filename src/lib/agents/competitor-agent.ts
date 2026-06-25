import { AgentDefinition, AgentResult, ValidationInput } from "@/types";
import { sleep, randomScore, randomDuration } from "@/lib/utils";

export const competitorAgent: AgentDefinition = {
  id: "competitor",
  name: "Competitor Agent",
  description: "Deep-dives into competitor landscape, funding, and market positioning.",
  icon: "⚔",
  category: "market",
  weight: 12,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    await sleep(randomDuration(900, 2000));
    const score = randomScore(50, 88);
    const status = score >= 75 ? "pass" : score >= 55 ? "warning" : "fail";

    const competitors = [
      { name: "CompeteFlow", funding: "$12M Series A", founded: 2020, employees: "50-100", strength: "Strong brand" },
      { name: "ValidateHub", funding: "$2.5M Seed", founded: 2022, employees: "10-20", strength: "Developer-focused" },
      { name: "LaunchMetrics Pro", funding: "Bootstrapped", founded: 2019, employees: "5-10", strength: "Niche SEO tools" },
    ];

    return {
      agentId: "competitor",
      agentName: "Competitor Agent",
      score,
      status,
      executionStatus: "success",
      isMock: true,
      summary: `Identified ${competitors.length} primary competitors in the ${input.targetMarket} space. ${score >= 75 ? "Market has clear differentiation opportunities." : "Highly competitive space with well-funded incumbents."}`,
      evidence: competitors.map((c, i) => ({
        title: c.name,
        source: "Crunchbase / LinkedIn (Mock)",
        snippet: `Founded ${c.founded} | Funding: ${c.funding} | Team: ${c.employees} | Key strength: ${c.strength}`,
        relevance: i === 0 ? ("high" as const) : ("medium" as const),
      })),
      risks: [
        "Competitors have established customer bases and brand recognition",
        score < 70 ? "Well-funded competitors can outspend you on marketing" : "Market shows room for innovative entrants",
        "Switching costs may be high for existing customers",
      ],
      recommendations: [
        "Focus on a specific niche underserved by current competitors",
        "Compete on UX and speed-to-value rather than feature count initially",
        "Target competitor dissatisfied users via review platforms",
        "Partner rather than compete where possible in early stages",
      ],
      metadata: { competitors, marketConcentration: score >= 75 ? "fragmented" : "concentrated" },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
