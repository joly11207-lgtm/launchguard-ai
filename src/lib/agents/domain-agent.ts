import { AgentDefinition, AgentResult, ValidationInput } from "@/types";
import { checkMultipleDomains } from "@/lib/integrations/domain-checker";
import { apiMode } from "@/lib/config/env";

const TLDS = [".com", ".io", ".co", ".app", ".dev", ".ai"];

export const domainAgent: AgentDefinition = {
  id: "domain",
  name: "Domain Agent",
  description: "Checks domain availability across TLDs and suggests alternatives.",
  icon: "🌐",
  category: "tech",
  weight: 10,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    const base = (input.productName || input.businessIdea.split(" ")[0])
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    const results = await checkMultipleDomains(base, TLDS);
    const isMock = results.some((r) => r.isMock);

    const dotComResult = results.find((r) => r.domain === `${base}.com`);
    const dotComAvail = dotComResult?.available ?? false;
    const availableCount = results.filter((r) => r.available).length;
    const score = dotComAvail ? Math.min(95, 75 + availableCount * 3) : Math.max(35, 40 + availableCount * 5);
    const status = score >= 80 ? "pass" : score >= 60 ? "warning" : "fail";
    const sourceLabel = isMock ? "WHOIS (Mock)" : "Domainr API";

    return {
      agentId: "domain",
      agentName: "Domain Agent",
      score,
      status,
      executionStatus: "success",
      isMock,
      summary: `${dotComAvail ? `${base}.com is AVAILABLE` : `${base}.com is TAKEN`}. ${availableCount} of ${TLDS.length} checked TLDs are available.${isMock && !apiMode.domain ? " (Mock data — set DOMAIN_API_KEY for real checks)" : ""}`,
      evidence: results.map((r) => ({
        title: r.domain,
        source: sourceLabel,
        url: r.available ? `https://www.namecheap.com/domains/registration/results/?domain=${r.domain}` : undefined,
        snippet: r.available ? "✓ Available for registration" : "✗ Currently registered",
        relevance: r.domain.endsWith(".com") ? ("high" as const) : ("medium" as const),
      })),
      risks: [
        ...(!dotComAvail ? ["Primary .com domain is taken — risk of user confusion and brand dilution"] : []),
        ...(results.find((r) => r.domain === `${base}.io`)?.available === false ? ["The .io extension (popular with SaaS) is also unavailable"] : []),
      ],
      recommendations: [
        dotComAvail
          ? `Register ${base}.com immediately before competitors do`
          : `Consider ${base}app.com or get${base}.com as alternatives`,
        "Register multiple TLDs to protect your brand",
        "Set up domain forwarding from all owned variants to your primary",
      ],
      metadata: { checkedDomains: results, primaryDomain: `${base}.com`, primaryAvailable: dotComAvail, mode: isMock ? "mock" : "live" },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
