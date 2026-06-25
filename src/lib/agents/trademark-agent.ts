import { AgentDefinition, AgentResult, ValidationInput } from "@/types";
import { searchTrademarks, TRADEMARK_LEGAL_DISCLAIMER } from "@/lib/integrations/trademark-search";

export const trademarkAgent: AgentDefinition = {
  id: "trademark",
  name: "Trademark Agent",
  description: "Preliminary trademark screening via public search sources. Not a legal opinion.",
  icon: "™",
  category: "legal",
  weight: 20,
  hasVetoPower: true,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    const productName = input.productName || input.businessIdea.split(" ")[0];

    const search = await searchTrademarks(productName);
    const { results, confidence, isMock } = search;

    // Risk classification
    const exactHighRisk = results.filter((r) => r.matchType === "exact" && r.riskLevel === "high");
    const exactMedRisk = results.filter((r) => r.matchType === "exact" && r.riskLevel === "medium");
    const similarRisk = results.filter((r) => r.matchType === "similar");
    const broadRisk = results.filter((r) => r.matchType === "broad");

    let score: number;
    let status: AgentResult["status"];
    let summary: string;
    const risks: string[] = [];
    const recommendations: string[] = [];

    if (exactHighRisk.length > 0) {
      // Exact match(es) with registered trademarks
      score = Math.max(10, 35 - exactHighRisk.length * 8);
      status = "fail";
      summary =
        `Preliminary screening found ${exactHighRisk.length} possible exact-match trademark registration(s) ` +
        `for "${productName}". This may indicate a potential conflict — attorney review is strongly recommended ` +
        `before proceeding. (Preliminary screening only — not a legal opinion.)`;
      risks.push(
        `Possible exact trademark match for "${productName}" detected in search results — potential conflict risk`,
        "Using this name without clearance may expose the business to opposition or legal challenges",
        "Requires professional trademark clearance search before any public launch or filing"
      );
      recommendations.push(
        "Consult a qualified trademark attorney for a full clearance search before using this name publicly",
        "Consider evaluating alternative brand names to reduce potential conflict risk",
        "Do not file a trademark application without professional counsel",
        "Set up a trademark watch service to monitor future filings"
      );
    } else if (exactMedRisk.length > 0 || similarRisk.length >= 2) {
      // Pending or similar marks
      score = Math.max(45, 65 - (exactMedRisk.length + similarRisk.length) * 5);
      status = "warning";
      summary =
        `Preliminary screening found possible similar or pending trademark registrations that may overlap ` +
        `with "${productName}". These may represent potential conflicts — attorney review is recommended. ` +
        `(Preliminary screening only — not a legal opinion.)`;
      risks.push(
        `Similar trademark(s) identified that could represent a possible overlap with "${productName}"`,
        "Pending applications may mature into blocking registrations",
        "Trademark landscape requires professional review before filing"
      );
      recommendations.push(
        "Engage a trademark attorney to evaluate possible conflicts with similar marks",
        "Monitor identified marks for status changes before launch",
        "Assess whether your use would fall within the same international class(es)",
        "Consider conducting a comprehensive TESS search with legal counsel"
      );
    } else if (similarRisk.length === 1 || broadRisk.length > 0) {
      // Broad or weak signals
      score = Math.min(82, 72 + Math.max(0, 3 - broadRisk.length) * 3);
      status = "pass";
      summary =
        `Preliminary screening did not identify clear exact-match trademark registrations for "${productName}". ` +
        `Some broad or loosely related results were found. Confidence in this assessment is ${confidence < 50 ? "low" : "moderate"} ` +
        `due to search coverage limitations. Attorney review is still recommended before filing. ` +
        `(Preliminary screening only — not a legal opinion.)`;
      risks.push(
        "Search coverage via public web sources is limited — database access may be incomplete",
        "Low confidence results require professional verification"
      );
      recommendations.push(
        "Conduct a professional trademark search via USPTO TESS or a trademark attorney before filing",
        "File a trademark application to secure your brand if the professional search clears the name",
        "Register in relevant international classes (e.g., IC 009, IC 035, IC 042 for software)"
      );
    } else {
      // No relevant results
      score = Math.min(88, 75 + (confidence > 50 ? 10 : 0));
      status = "pass";
      summary =
        `Preliminary screening did not surface obvious trademark conflicts for "${productName}" in search results. ` +
        `Note: this screening has ${confidence < 40 ? "low" : "moderate"} confidence and is not a substitute for a ` +
        `professional trademark clearance search. (Preliminary screening only — not a legal opinion.)`;
      risks.push(
        "Public search coverage is limited — absence of results does not guarantee a clear name",
        "Trademark databases require professional access for comprehensive clearance"
      );
      recommendations.push(
        "Commission a professional trademark clearance search before public launch or filing",
        "File a trademark application once a professional search confirms the name is available",
        "Register in both USPTO and EUIPO for US and EU coverage"
      );
    }

    recommendations.push("Set up a trademark monitoring service after registration to catch future conflicts");

    const evidence = [
      ...exactHighRisk.map((r) => ({
        title: r.title,
        source: r.source,
        url: r.url,
        snippet: r.snippet,
        relevance: "high" as const,
      })),
      ...exactMedRisk.map((r) => ({
        title: r.title,
        source: r.source,
        url: r.url,
        snippet: r.snippet,
        relevance: "high" as const,
      })),
      ...similarRisk.map((r) => ({
        title: r.title,
        source: r.source,
        url: r.url,
        snippet: r.snippet,
        relevance: "medium" as const,
      })),
      ...broadRisk.slice(0, 3).map((r) => ({
        title: r.title,
        source: r.source,
        url: r.url,
        snippet: r.snippet,
        relevance: "low" as const,
      })),
      {
        title: "Preliminary Trademark Screening — Legal Disclaimer",
        source: "LaunchGuard AI",
        snippet: TRADEMARK_LEGAL_DISCLAIMER,
        relevance: "high" as const,
      },
    ];

    return {
      agentId: "trademark",
      agentName: "Trademark Agent",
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
        legalDisclaimer: TRADEMARK_LEGAL_DISCLAIMER,
        queriesRun: search.queriesRun,
        resultCounts: {
          exactHigh: exactHighRisk.length,
          exactMedium: exactMedRisk.length,
          similar: similarRisk.length,
          broad: broadRisk.length,
          total: results.length,
        },
      },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
