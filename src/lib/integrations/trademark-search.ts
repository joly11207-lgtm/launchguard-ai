import { serperSearch, SerperOrganic } from "@/lib/integrations/serper";

export type MatchType = "exact" | "similar" | "broad" | "unrelated";
export type RiskLevel = "high" | "medium" | "low";

export interface TrademarkResult {
  title: string;
  source: string;
  url: string;
  snippet: string;
  matchType: MatchType;
  riskLevel: RiskLevel;
  query: string;
}

export interface TrademarkSearchOutput {
  results: TrademarkResult[];
  confidence: number; // 0–100: how sure we are about the risk assessment
  isMock: boolean;
  queriesRun: string[];
}

const LEGAL_DISCLAIMER =
  "Preliminary screening only. Results are not a legal opinion and do not constitute legal advice. " +
  "This search may not be complete or current. Always consult a qualified trademark attorney before " +
  "making any filing, branding, or business decisions.";

export const TRADEMARK_LEGAL_DISCLAIMER = LEGAL_DISCLAIMER;

function classifyOrganic(item: SerperOrganic, productName: string, query: string): TrademarkResult {
  const nameLower = productName.toLowerCase();
  const combined = `${item.title} ${item.snippet}`.toLowerCase();

  let matchType: MatchType = "broad";
  let riskLevel: RiskLevel = "low";

  const exactInTitle = item.title.toLowerCase().includes(nameLower);
  const exactInSnippet = item.snippet.toLowerCase().includes(nameLower);

  const isTrademarkSource =
    item.link.includes("tmsearch.uspto.gov") ||
    item.link.includes("tsdr.uspto.gov") ||
    item.link.includes("trademarks.justia.com") ||
    item.link.includes("euipo.europa.eu") ||
    item.link.includes("uspto.report") ||
    item.link.includes("trademark");

  const isRegistered = /registered|live|section 8|incontestable/i.test(combined);
  const isPending = /pending|intent to use|itu|published for opposition/i.test(combined);

  if (exactInTitle && isTrademarkSource && isRegistered) {
    matchType = "exact";
    riskLevel = "high";
  } else if (exactInTitle && isTrademarkSource) {
    matchType = "exact";
    riskLevel = isPending ? "medium" : "high";
  } else if (exactInTitle || (exactInSnippet && isTrademarkSource)) {
    matchType = "similar";
    riskLevel = "medium";
  } else if (exactInSnippet) {
    matchType = "similar";
    riskLevel = "low";
  } else if (isTrademarkSource) {
    matchType = "broad";
    riskLevel = "low";
  } else {
    matchType = "unrelated";
    riskLevel = "low";
  }

  // Site-specific boosts
  if (query.startsWith("site:")) {
    if (exactInTitle) { matchType = "exact"; riskLevel = "high"; }
    else if (exactInSnippet) { matchType = "similar"; riskLevel = riskLevel === "low" ? "medium" : riskLevel; }
  }

  return {
    title: item.title,
    source: new URL(item.link).hostname.replace("www.", ""),
    url: item.link,
    snippet: item.snippet,
    matchType,
    riskLevel,
    query,
  };
}

function computeConfidence(results: TrademarkResult[], queriesRun: number): number {
  if (queriesRun === 0) return 20;
  // More queries + more trademark-source hits = higher confidence
  const sourcedHits = results.filter((r) => r.matchType !== "unrelated").length;
  const base = Math.min(40 + queriesRun * 10, 70);
  const boost = Math.min(sourcedHits * 5, 25);
  return Math.min(base + boost, 95);
}

export async function searchTrademarks(productName: string): Promise<TrademarkSearchOutput> {
  const queries = [
    `"${productName}" trademark`,
    `site:tsdr.uspto.gov "${productName}"`,
    `site:trademarks.justia.com "${productName}"`,
    `site:uspto.report "${productName}"`,
    `"${productName}" "Class" trademark registered`,
  ];

  const allResults: TrademarkResult[] = [];
  const queriesRun: string[] = [];

  for (const q of queries) {
    const res = await serperSearch(q, 5);
    if (!res) continue;
    queriesRun.push(q);
    for (const item of res.organic ?? []) {
      allResults.push(classifyOrganic(item, productName, q));
    }
  }

  if (queriesRun.length === 0) {
    return mockTrademarkSearch(productName);
  }

  // Deduplicate by URL
  const seen = new Set<string>();
  const unique = allResults.filter((r) => {
    if (seen.has(r.url)) return false;
    seen.add(r.url);
    return true;
  });

  const confidence = computeConfidence(unique, queriesRun.length);

  return { results: unique, confidence, isMock: false, queriesRun };
}

export function mockTrademarkSearch(productName: string): TrademarkSearchOutput {
  const name = productName.toLowerCase();
  // Deterministic seed from product name length
  const seed = name.length % 4;

  if (seed === 0) {
    // High-risk scenario
    return {
      results: [
        {
          title: `${productName} - Trademark Registration - USPTO`,
          source: "tsdr.uspto.gov",
          url: "https://tsdr.uspto.gov",
          snippet: `Live trademark registration for "${productName}" in International Class 042 (Software as a Service). Registered mark, Section 8 accepted.`,
          matchType: "exact",
          riskLevel: "high",
          query: `"${productName}" trademark`,
        },
        {
          title: `${productName} LLC - Trademark Details`,
          source: "trademarks.justia.com",
          url: "https://trademarks.justia.com",
          snippet: `${productName} LLC holds a live registered trademark covering technology services (IC 035, IC 042). Filed 2021, registered 2022.`,
          matchType: "exact",
          riskLevel: "high",
          query: `site:trademarks.justia.com "${productName}"`,
        },
      ],
      confidence: 45,
      isMock: true,
      queriesRun: [],
    };
  }

  if (seed === 1) {
    // Medium-risk scenario
    return {
      results: [
        {
          title: `${productName}ing - USPTO Trademark Application`,
          source: "tsdr.uspto.gov",
          url: "https://tsdr.uspto.gov",
          snippet: `Intent-to-use application published for opposition. Mark: "${productName}ING" covering software products (IC 009). Status: Pending.`,
          matchType: "similar",
          riskLevel: "medium",
          query: `"${productName}" trademark`,
        },
        {
          title: `${productName} Technologies - Justia Trademarks`,
          source: "trademarks.justia.com",
          url: "https://trademarks.justia.com",
          snippet: `Similar mark "${productName} Technologies" — status abandoned 2020. Possible similar marks may still cause confusion.`,
          matchType: "broad",
          riskLevel: "low",
          query: `site:trademarks.justia.com "${productName}"`,
        },
      ],
      confidence: 42,
      isMock: true,
      queriesRun: [],
    };
  }

  if (seed === 2) {
    // Low-risk scenario (broad/unrelated only)
    return {
      results: [
        {
          title: `How to File a Trademark - USPTO Guide`,
          source: "uspto.gov",
          url: "https://www.uspto.gov/trademarks",
          snippet: "Steps to register a trademark with the USPTO. General guidance on classes, fees, and the application process.",
          matchType: "unrelated",
          riskLevel: "low",
          query: `"${productName}" trademark`,
        },
      ],
      confidence: 30,
      isMock: true,
      queriesRun: [],
    };
  }

  // seed === 3: No results — low confidence
  return {
    results: [],
    confidence: 25,
    isMock: true,
    queriesRun: [],
  };
}
