import { AgentDefinition, AgentResult, ValidationInput } from "@/types";
import { sleep, randomScore, randomDuration } from "@/lib/utils";

export const seoAgent: AgentDefinition = {
  id: "seo",
  name: "SEO Agent",
  description: "Evaluates keyword opportunities, search demand, and organic growth potential.",
  icon: "📈",
  category: "seo",
  weight: 10,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    await sleep(randomDuration(800, 1800));
    const score = randomScore(52, 92);
    const status = score >= 75 ? "pass" : score >= 55 ? "warning" : "fail";

    const keywords = [
      { keyword: `best ${input.targetMarket.toLowerCase()} tools`, volume: Math.floor(Math.random() * 8000 + 2000), difficulty: Math.floor(Math.random() * 40 + 30), cpc: `$${(Math.random() * 8 + 2).toFixed(2)}` },
      { keyword: `${input.targetMarket.toLowerCase()} validation`, volume: Math.floor(Math.random() * 3000 + 500), difficulty: Math.floor(Math.random() * 30 + 20), cpc: `$${(Math.random() * 5 + 1).toFixed(2)}` },
      { keyword: `how to validate ${input.targetMarket.toLowerCase()} idea`, volume: Math.floor(Math.random() * 2000 + 300), difficulty: Math.floor(Math.random() * 20 + 10), cpc: `$${(Math.random() * 3 + 0.5).toFixed(2)}` },
    ];

    return {
      agentId: "seo",
      agentName: "SEO Agent",
      score,
      status,
      executionStatus: "success",
      isMock: true,
      summary: `SEO opportunity score: ${score}/100. ${score >= 75 ? "Strong organic growth potential identified with achievable keyword targets." : "Competitive keyword landscape — content differentiation required."}`,
      evidence: keywords.map((k) => ({
        title: `Keyword: "${k.keyword}"`,
        source: "Ahrefs / SEMrush (Mock)",
        snippet: `Monthly Volume: ${k.volume.toLocaleString()} | Difficulty: ${k.difficulty}/100 | CPC: ${k.cpc}`,
        relevance: "high" as const,
      })),
      risks: [
        score < 70 ? "Primary keywords have KD 50+ — expect 12-18 months for organic rankings" : "Keywords are accessible for a new entrant",
        "Established players hold featured snippets and knowledge panels",
      ],
      recommendations: [
        "Start with informational 'how-to' content targeting low-difficulty keywords",
        "Build topical authority before targeting high-volume competitive terms",
        "Invest in technical SEO from day one (site speed, structured data)",
        "Consider programmatic SEO if product has location or category variants",
      ],
      metadata: { keywords, domainAuthorityNeeded: score >= 75 ? "Low (0-20 DA)" : "Medium (30-50 DA)", timeToFirstPage: score >= 75 ? "3-6 months" : "12-18 months" },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
