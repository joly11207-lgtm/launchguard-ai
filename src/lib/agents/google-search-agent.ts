import { AgentDefinition, AgentResult, Evidence, ValidationInput } from "@/types";
import { sleep, randomScore, randomDuration } from "@/lib/utils";
import { serperSearch } from "@/lib/integrations/serper";

export const googleSearchAgent: AgentDefinition = {
  id: "google-search",
  name: "Google Search Agent",
  description: "Analyzes search results, market presence, and online competition.",
  icon: "🔍",
  category: "market",
  weight: 10,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    const searchQuery = input.productName
      ? `${input.productName} ${input.targetMarket} competitor alternative`
      : `${input.businessIdea.slice(0, 60)} ${input.targetMarket}`;

    // ── Live mode via Serper ───────────────────────────────────────────────────
    const serperData = await serperSearch(searchQuery, 10);

    if (serperData) {
      const results = serperData.organic ?? [];
      const competitorCount = results.length;
      const score = competitorCount >= 8 ? 60 : competitorCount >= 4 ? 74 : 85;
      const status = score >= 80 ? "pass" : score >= 60 ? "warning" : "fail";

      const evidence: Evidence[] = results.slice(0, 6).map((r, i) => ({
        title: r.title,
        source: "Google Search (Serper)",
        url: r.link,
        snippet: r.snippet,
        relevance: (i < 2 ? "high" : i < 4 ? "medium" : "low") as "high" | "medium" | "low",
      }));

      return {
        agentId: "google-search",
        agentName: "Google Search Agent",
        score,
        status,
        executionStatus: "success",
        isMock: false,
        summary: `Found ${competitorCount} results for "${searchQuery.slice(0, 50)}". Market is ${score >= 80 ? "accessible with room for entry" : score >= 60 ? "competitive — differentiation required" : "saturated with established players"}.`,
        evidence,
        risks: [
          competitorCount >= 8 ? `${competitorCount} competitors visible in top search results — crowded space` : "",
          score < 70 ? "Strong incumbent brand presence in top results" : "",
        ].filter(Boolean),
        recommendations: [
          "Identify the weakest competitors in the results and target their gaps",
          "Target long-tail keywords to enter the market cost-effectively",
          "Analyze top-ranked competitors' reviews for unmet needs",
          "Create content strategy targeting informational queries first",
        ],
        metadata: { competitorCount, query: searchQuery, mode: "live" },
        executedAt: new Date().toISOString(),
        durationMs: Date.now() - start,
      };
    }

    // ── Mock fallback ──────────────────────────────────────────────────────────
    await sleep(randomDuration(700, 1600));
    const score = randomScore(55, 90);
    const status = score >= 75 ? "pass" : score >= 55 ? "warning" : "fail";
    const competitorCount = Math.floor(Math.random() * 15) + 3;

    return {
      agentId: "google-search",
      agentName: "Google Search Agent",
      score,
      status,
      executionStatus: "success",
      isMock: true,
      summary: `[Mock] Search analysis shows ${competitorCount} established competitors. Market is ${score >= 75 ? "competitive but accessible" : "highly saturated"}.`,
      evidence: [
        { title: "Search volume estimate", source: "Google Trends (Mock)", snippet: `Approx. 12,000–18,000 monthly searches for related terms.`, relevance: "high" },
        { title: "Competitor #1", source: "Google SERP (Mock)", url: "https://google.com/search?q=" + encodeURIComponent(searchQuery), snippet: "Established player with 500K+ monthly visitors.", relevance: "high" },
        { title: "Competitor #2", source: "Google SERP (Mock)", snippet: "VC-backed startup with recent $5M seed round. Growing 40% YoY.", relevance: "high" },
        { title: "Market overview", source: "Google SERP (Mock)", snippet: `${competitorCount - 2} smaller competitors identified in adjacent positions.`, relevance: "medium" },
      ],
      risks: [
        `${competitorCount} direct competitors on first page of results`,
        score < 70 ? "High CPC ($8–15) for primary keywords" : "Moderate CPC with organic opportunity",
      ],
      recommendations: [
        "Identify your differentiated positioning",
        "Target long-tail keywords to enter cost-effectively",
        "Analyze top competitors' weaknesses via reviews",
        "Create content strategy targeting informational queries first",
      ],
      metadata: { competitorCount, mode: "mock" },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
