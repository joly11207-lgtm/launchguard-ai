import { AgentDefinition, AgentResult, ValidationInput } from "@/types";
import { searchPatents, PATENT_LEGAL_DISCLAIMER } from "@/lib/integrations/patent-search";

export const patentAgent: AgentDefinition = {
  id: "patent",
  name: "Patent Agent",
  description: "Preliminary patent landscape screening via public search sources. Not a legal opinion.",
  icon: "⚖",
  category: "legal",
  weight: 20,
  hasVetoPower: true,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    const productName = input.productName || input.businessIdea.split(" ")[0];

    const search = await searchPatents(productName, input.businessIdea);
    const { results, confidence, isMock } = search;

    // Risk classification
    const highRisk = results.filter((r) => r.riskLevel === "high");
    const medRisk = results.filter((r) => r.riskLevel === "medium");
    const lowRisk = results.filter((r) => r.riskLevel === "low" && r.matchType !== "unrelated");
    const similarResults = results.filter((r) => r.matchType === "similar" || r.matchType === "exact");

    let score: number;
    let status: AgentResult["status"];
    let summary: string;
    const risks: string[] = [];
    const recommendations: string[] = [];

    if (highRisk.length > 0) {
      // Highly similar functional patents found
      score = Math.max(12, 40 - highRisk.length * 8);
      status = "fail";
      summary =
        `Preliminary patent screening surfaced ${highRisk.length} result(s) with possible functional overlap ` +
        `with the described business idea. These may represent potential patent risks — a Freedom to Operate ` +
        `(FTO) analysis by a qualified patent attorney is strongly recommended before product development. ` +
        `(Preliminary screening only — not a legal opinion.)`;
      risks.push(
        "Possible patent overlap detected — core functionality may intersect with existing patent claims",
        "Operating without an FTO opinion may expose the business to patent infringement claims",
        "Patent claims require professional legal interpretation — this screening cannot determine actual risk"
      );
      recommendations.push(
        "Engage a patent attorney for a Freedom to Operate (FTO) analysis before building core features",
        "Document your independent development process and any prior art you discover",
        "Evaluate whether the identified patents have expired or been invalidated",
        "Consider designing around identified patents with guidance from legal counsel"
      );
    } else if (medRisk.length > 0 || similarResults.length >= 2) {
      score = Math.max(48, 68 - (medRisk.length + similarResults.length) * 4);
      status = "warning";
      summary =
        `Preliminary patent screening found ${medRisk.length + similarResults.length} result(s) in a similar ` +
        `space as the described idea. These may include pending applications or patents with overlapping claims. ` +
        `Professional patent review is recommended. (Preliminary screening only — not a legal opinion.)`;
      risks.push(
        "Pending patent applications in a similar area could mature and affect product development",
        "Patent landscape in this space warrants professional monitoring",
        "Scope of identified patent claims requires attorney-level interpretation"
      );
      recommendations.push(
        "Commission a professional patent landscape search before significant product investment",
        "Monitor identified pending applications for grant status",
        "Consider filing a provisional patent application to establish a priority date for novel features",
        "Review whether identified patents cover your specific implementation or only general concepts"
      );
    } else if (lowRisk.length > 0) {
      score = Math.min(82, 70 + (confidence > 50 ? 8 : 3));
      status = "pass";
      summary =
        `Preliminary patent screening did not identify closely similar patents for the described idea. ` +
        `Some broad prior art exists in the general space, which is typical for most software products. ` +
        `Confidence in this assessment is ${confidence < 45 ? "low" : "moderate"}. ` +
        `(Preliminary screening only — not a legal opinion.)`;
      risks.push(
        "Broad prior art exists in this space — some general concepts may be covered by existing patents",
        "Public web search coverage is limited — a professional search is more comprehensive"
      );
      recommendations.push(
        "Conduct a professional patent landscape search before major product investment",
        "Document all novel innovations for potential patent filings",
        "Consider filing a provisional patent application for genuinely novel features"
      );
    } else {
      score = Math.min(87, 74 + (confidence > 50 ? 10 : 2));
      status = "pass";
      summary =
        `Preliminary patent screening did not surface obvious patent conflicts for the described business idea. ` +
        `This result has ${confidence < 40 ? "low" : "moderate"} confidence due to search coverage limitations ` +
        `and should not be interpreted as a freedom-to-operate clearance. ` +
        `(Preliminary screening only — not a legal opinion.)`;
      risks.push(
        "Absence of results in a public web search does not guarantee freedom to operate",
        "Patent databases require professional access for comprehensive searches"
      );
      recommendations.push(
        "Engage a patent attorney for a professional freedom-to-operate analysis before launch",
        "Document novel innovations as they are developed for potential IP protection",
        "Monitor the patent landscape quarterly as the product evolves"
      );
    }

    recommendations.push(
      "Maintain records of your development process to support any future IP claims or defenses"
    );

    const evidence = [
      ...highRisk.map((r) => ({
        title: r.title,
        source: r.source,
        url: r.url,
        snippet: r.snippet,
        relevance: "high" as const,
      })),
      ...medRisk.map((r) => ({
        title: r.title,
        source: r.source,
        url: r.url,
        snippet: r.snippet,
        relevance: "high" as const,
      })),
      ...lowRisk.slice(0, 3).map((r) => ({
        title: r.title,
        source: r.source,
        url: r.url,
        snippet: r.snippet,
        relevance: "medium" as const,
      })),
      {
        title: "Preliminary Patent Screening — Legal Disclaimer",
        source: "LaunchGuard AI",
        snippet: PATENT_LEGAL_DISCLAIMER,
        relevance: "high" as const,
      },
    ];

    return {
      agentId: "patent",
      agentName: "Patent Agent",
      score,
      status,
      executionStatus: "success",
      isMock,
      summary,
      evidence,
      risks,
      recommendations,
      metadata: {
        confidence,
        legalDisclaimer: PATENT_LEGAL_DISCLAIMER,
        queriesRun: search.queriesRun,
        resultCounts: {
          high: highRisk.length,
          medium: medRisk.length,
          low: lowRisk.length,
          total: results.length,
        },
      },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
