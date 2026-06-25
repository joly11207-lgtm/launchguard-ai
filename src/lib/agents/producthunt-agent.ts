import { AgentDefinition, AgentResult, Evidence, ValidationInput } from "@/types";
import { sleep, randomScore, randomDuration } from "@/lib/utils";
import { serperSearch } from "@/lib/integrations/serper";

export const productHuntAgent: AgentDefinition = {
  id: "product-hunt",
  name: "Product Hunt Agent",
  description: "Searches Product Hunt for similar launches, upvotes, and community reception.",
  icon: "🚀",
  category: "market",
  weight: 8,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    const name = input.productName || input.businessIdea.split(" ").slice(0, 3).join(" ");

    // ── Live mode: site:producthunt.com search via Serper ─────────────────────
    const phQuery = `site:producthunt.com "${name}"`;
    const broadQuery = `site:producthunt.com ${input.targetMarket} ${input.businessIdea.slice(0, 40)}`;

    const [nameResults, broadResults] = await Promise.all([
      serperSearch(phQuery, 5),
      serperSearch(broadQuery, 8),
    ]);

    if (nameResults || broadResults) {
      const exactHits = nameResults?.organic ?? [];
      const categoryHits = broadResults?.organic ?? [];
      const allHits = [...exactHits, ...categoryHits.filter(
        (r) => !exactHits.some((e) => e.link === r.link)
      )].slice(0, 8);

      const similarLaunches = allHits.length;
      const hasExactMatch = exactHits.length > 0;
      const score = hasExactMatch ? 55 : similarLaunches >= 6 ? 65 : similarLaunches >= 2 ? 78 : 88;
      const status = score >= 78 ? "pass" : score >= 60 ? "warning" : "fail";

      const evidence: Evidence[] = [
        {
          title: `${similarLaunches} related launches found`,
          source: "Product Hunt (via Google Search)",
          url: `https://www.producthunt.com/search?q=${encodeURIComponent(name)}`,
          snippet: hasExactMatch
            ? `Exact name match found on Product Hunt — review carefully.`
            : `${similarLaunches} similar products in the ${input.targetMarket} category.`,
          relevance: "high",
        },
        ...allHits.slice(0, 5).map((r) => ({
          title: r.title,
          source: "Product Hunt",
          url: r.link,
          snippet: r.snippet,
          relevance: (exactHits.includes(r) ? "high" : "medium") as "high" | "medium" | "low",
        })),
      ];

      return {
        agentId: "product-hunt",
        agentName: "Product Hunt Agent",
        score,
        status,
        executionStatus: "success",
        isMock: false,
        summary: hasExactMatch
          ? `"${name}" already appears on Product Hunt. Review existing products before launch.`
          : `${similarLaunches} similar products found on Product Hunt. ${score >= 78 ? "Category has appetite but your name is fresh." : "Competitive category — strong differentiation required."}`,
        evidence,
        risks: [
          hasExactMatch ? `"${name}" or similar name already exists on Product Hunt` : "",
          similarLaunches >= 6 ? "Active PH category — you'll need a strong launch strategy to stand out" : "",
        ].filter(Boolean),
        recommendations: [
          "Schedule your PH launch for Tuesday–Thursday at 12:01 AM PST",
          "Build a maker profile and engage in relevant PH discussions before launch",
          "Prepare a PH-exclusive deal (lifetime discount or free tier)",
          "Gather 50+ email subscribers for launch-day upvote momentum",
        ],
        metadata: { similarLaunches, hasExactMatch, mode: "live" },
        executedAt: new Date().toISOString(),
        durationMs: Date.now() - start,
      };
    }

    // ── Mock fallback ──────────────────────────────────────────────────────────
    await sleep(randomDuration(700, 1500));
    const score = randomScore(55, 88);
    const status = score >= 75 ? "pass" : score >= 55 ? "warning" : "fail";
    const similarLaunches = Math.floor(Math.random() * 12) + 1;
    const topUpvotes = Math.floor(Math.random() * 1500) + 100;

    return {
      agentId: "product-hunt",
      agentName: "Product Hunt Agent",
      score,
      status,
      executionStatus: "success",
      isMock: true,
      summary: `[Mock] Found ${similarLaunches} similar products on Product Hunt. ${score >= 75 ? "Community appetite exists." : "Market saturation on PH — differentiation critical."}`,
      evidence: [
        { title: `${similarLaunches} similar launches found`, source: "Product Hunt (Mock)", url: "https://producthunt.com", snippet: `Average upvotes: ${Math.floor(topUpvotes * 0.6).toLocaleString()}. Category: ${input.targetMarket}`, relevance: "high" },
        { title: "Top Launch: ValidateAI Pro", source: "Product Hunt (Mock)", url: "https://producthunt.com", snippet: `#1 Product of the Day — ${topUpvotes.toLocaleString()} upvotes, 234 comments.`, relevance: "high" },
        { title: "Community sentiment", source: "Product Hunt (Mock)", snippet: "Feedback themes: faster results, better reporting, Notion/Slack integrations.", relevance: "medium" },
      ],
      risks: [
        similarLaunches > 8 ? "Multiple similar products already launched — differentiation critical" : "Limited PH history suggests emerging category",
        "PH launches have declining acquisition impact without a PR strategy",
      ],
      recommendations: [
        "Schedule your PH launch for Tuesday–Thursday 12:01 AM PST",
        "Build a hunter outreach list 3 months before launch",
        "Prepare a PH exclusive deal to maximize upvote conversion",
      ],
      metadata: { similarLaunches, topUpvotes, mode: "mock" },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
