import { serperSearch, SerperOrganic } from "@/lib/integrations/serper";

export type PatentMatchType = "exact" | "similar" | "broad" | "unrelated";
export type PatentRiskLevel = "high" | "medium" | "low";

export interface PatentResult {
  title: string;
  source: string;
  url: string;
  snippet: string;
  matchType: PatentMatchType;
  riskLevel: PatentRiskLevel;
  query: string;
}

export interface PatentSearchOutput {
  results: PatentResult[];
  confidence: number; // 0–100
  isMock: boolean;
  queriesRun: string[];
}

const LEGAL_DISCLAIMER =
  "Preliminary patent screening only. Results are not a freedom-to-operate opinion and do not " +
  "constitute legal advice. Patent claims are complex and require professional interpretation. " +
  "Always consult a qualified patent attorney before making any product or business decisions.";

export const PATENT_LEGAL_DISCLAIMER = LEGAL_DISCLAIMER;

function extractCoreFeature(businessIdea: string): string {
  // Take first ~4 words as a representative feature phrase
  return businessIdea.split(/\s+/).slice(0, 4).join(" ");
}

function classifyPatentOrganic(
  item: SerperOrganic,
  productName: string,
  businessIdea: string,
  query: string
): PatentResult {
  const nameLower = productName.toLowerCase();
  const ideaWords = businessIdea.toLowerCase().split(/\s+/).filter((w) => w.length > 4);
  const combined = `${item.title} ${item.snippet}`.toLowerCase();

  const isPatentSource =
    item.link.includes("patents.google.com") ||
    item.link.includes("patents.justia.com") ||
    item.link.includes("worldwide.espacenet.com") ||
    item.link.includes("patft.uspto.gov") ||
    item.link.includes("appft.uspto.gov") ||
    item.link.includes("patent");

  const exactNameMatch = combined.includes(nameLower);
  const ideaWordMatches = ideaWords.filter((w) => combined.includes(w)).length;
  const ideaMatchRatio = ideaWords.length > 0 ? ideaWordMatches / ideaWords.length : 0;

  const isGranted = /granted|issued|patent no\.|us\d{7,}/i.test(combined);
  const isPending = /pending|published|application/i.test(combined);

  let matchType: PatentMatchType = "unrelated";
  let riskLevel: PatentRiskLevel = "low";

  if (isPatentSource && exactNameMatch && isGranted) {
    matchType = "exact";
    riskLevel = "high";
  } else if (isPatentSource && ideaMatchRatio >= 0.5 && isGranted) {
    matchType = "similar";
    riskLevel = "high";
  } else if (isPatentSource && ideaMatchRatio >= 0.3) {
    matchType = "similar";
    riskLevel = isPending ? "medium" : "medium";
  } else if (isPatentSource && ideaMatchRatio > 0) {
    matchType = "broad";
    riskLevel = "low";
  } else if (isPatentSource) {
    matchType = "broad";
    riskLevel = "low";
  } else if (ideaMatchRatio >= 0.3) {
    matchType = "broad";
    riskLevel = "low";
  }

  return {
    title: item.title,
    source: (() => { try { return new URL(item.link).hostname.replace("www.", ""); } catch { return item.link; } })(),
    url: item.link,
    snippet: item.snippet,
    matchType,
    riskLevel,
    query,
  };
}

function computePatentConfidence(results: PatentResult[], queriesRun: number): number {
  if (queriesRun === 0) return 20;
  const relevantHits = results.filter((r) => r.matchType !== "unrelated").length;
  const base = Math.min(35 + queriesRun * 10, 65);
  const boost = Math.min(relevantHits * 6, 25);
  return Math.min(base + boost, 92);
}

export async function searchPatents(
  productName: string,
  businessIdea: string
): Promise<PatentSearchOutput> {
  const coreFeature = extractCoreFeature(businessIdea);

  const queries = [
    `"${businessIdea.slice(0, 60)}" patent`,
    `site:patents.google.com "${coreFeature}"`,
    `"${coreFeature}" patent`,
    `"${productName}" patent`,
    `"${businessIdea.slice(0, 50)}" "prior art"`,
  ];

  const allResults: PatentResult[] = [];
  const queriesRun: string[] = [];

  for (const q of queries) {
    const res = await serperSearch(q, 5);
    if (!res) continue;
    queriesRun.push(q);
    for (const item of res.organic ?? []) {
      allResults.push(classifyPatentOrganic(item, productName, businessIdea, q));
    }
  }

  if (queriesRun.length === 0) {
    return mockPatentSearch(productName, businessIdea);
  }

  const seen = new Set<string>();
  const unique = allResults.filter((r) => {
    if (seen.has(r.url)) return false;
    seen.add(r.url);
    return true;
  });

  const confidence = computePatentConfidence(unique, queriesRun.length);

  return { results: unique, confidence, isMock: false, queriesRun };
}

export function mockPatentSearch(productName: string, businessIdea: string): PatentSearchOutput {
  const seed = (productName.length + businessIdea.length) % 4;

  if (seed === 0) {
    // High-risk scenario
    return {
      results: [
        {
          title: `US10,987,654 - Method for automated ${businessIdea.split(" ").slice(0, 3).join(" ")} using AI`,
          source: "patents.google.com",
          url: "https://patents.google.com",
          snippet: `Granted patent covering systems and methods for ${businessIdea.slice(0, 60)}. Assignee: ValidateTech Corp. Filed 2022. Claims cover automated analysis workflows.`,
          matchType: "similar",
          riskLevel: "high",
          query: `"${businessIdea.slice(0, 50)}" patent`,
        },
        {
          title: `US11,234,567 - System for AI-driven market analysis`,
          source: "patents.google.com",
          url: "https://patents.google.com",
          snippet: "Granted patent with broad claims on machine-learning-based competitive intelligence systems. Assignee: MarketAI Inc. Status: Active.",
          matchType: "broad",
          riskLevel: "medium",
          query: `"${productName}" patent`,
        },
      ],
      confidence: 40,
      isMock: true,
      queriesRun: [],
    };
  }

  if (seed === 1) {
    // Medium-risk scenario
    return {
      results: [
        {
          title: `US20240012345 - AI-driven product validation methodology`,
          source: "patents.google.com",
          url: "https://patents.google.com",
          snippet: `Pending application covering AI-assisted startup validation processes. Assignee: StartupTools LLC. Filed 2024. Status: Published — awaiting examination.`,
          matchType: "similar",
          riskLevel: "medium",
          query: `"${businessIdea.slice(0, 50)}" patent`,
        },
      ],
      confidence: 38,
      isMock: true,
      queriesRun: [],
    };
  }

  if (seed === 2) {
    // Low-risk / broad prior art
    return {
      results: [
        {
          title: "Overview of Prior Art in Software Validation Tools",
          source: "patents.justia.com",
          url: "https://patents.justia.com",
          snippet: "General prior art landscape for software-based validation. No specific claims closely matching the described product were identified in this search.",
          matchType: "broad",
          riskLevel: "low",
          query: `"${businessIdea.slice(0, 50)}" "prior art"`,
        },
      ],
      confidence: 28,
      isMock: true,
      queriesRun: [],
    };
  }

  // seed === 3: No results
  return {
    results: [],
    confidence: 22,
    isMock: true,
    queriesRun: [],
  };
}
