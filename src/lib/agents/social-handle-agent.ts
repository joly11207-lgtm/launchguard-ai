import { AgentDefinition, AgentResult, ValidationInput } from "@/types";
import { sleep, randomDuration } from "@/lib/utils";

export const socialHandleAgent: AgentDefinition = {
  id: "social-handle",
  name: "Social Handle Agent",
  description: "Checks username availability across Twitter/X, Instagram, LinkedIn, TikTok, and more.",
  icon: "@",
  category: "brand",
  weight: 7,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    await sleep(randomDuration(800, 1600));
    const handle = (input.productName || input.businessIdea.split(" ")[0]).toLowerCase().replace(/\s+/g, "").slice(0, 15);

    const platforms = [
      { name: "Twitter / X", handle: `@${handle}`, available: Math.random() > 0.45 },
      { name: "Instagram", handle: `@${handle}`, available: Math.random() > 0.4 },
      { name: "LinkedIn", handle: `linkedin.com/company/${handle}`, available: Math.random() > 0.35 },
      { name: "TikTok", handle: `@${handle}`, available: Math.random() > 0.3 },
      { name: "YouTube", handle: `@${handle}`, available: Math.random() > 0.5 },
      { name: "Reddit", handle: `r/${handle}`, available: Math.random() > 0.55 },
    ];

    const availableCount = platforms.filter((p) => p.available).length;
    const score = Math.round((availableCount / platforms.length) * 100);
    const status = score >= 67 ? "pass" : score >= 40 ? "warning" : "fail";

    return {
      agentId: "social-handle",
      agentName: "Social Handle Agent",
      score,
      status,
      executionStatus: "success",
      isMock: true,
      summary: `${availableCount} of ${platforms.length} social handles available for "@${handle}". ${score >= 67 ? "Good social media presence possible with this name." : "Limited handle availability may force brand inconsistency."}`,
      evidence: platforms.map((p) => ({
        title: p.name,
        source: `${p.name} (Mock Check)`,
        snippet: p.available ? `${p.handle} — AVAILABLE` : `${p.handle} — TAKEN`,
        relevance: p.name === "Twitter / X" || p.name === "Instagram" ? ("high" as const) : ("medium" as const),
      })),
      risks: [
        availableCount < 3 ? "Handle unavailability across major platforms creates brand confusion risk" : "",
        !platforms.find((p) => p.name === "Twitter / X")?.available ? "Twitter/X handle is taken — critical for B2B and tech audiences" : "",
      ].filter(Boolean),
      recommendations: [
        availableCount < platforms.length ? `Consider "${handle}app" or "${handle}hq" variants for unavailable platforms` : `Claim all ${availableCount} available handles immediately`,
        "Register handles even on platforms you won't use yet — prevents squatting",
        "Set up consistent branding across all social profiles on day one",
        "Consider username.com for monitoring all social handles in one place",
      ],
      metadata: { handle, platformResults: platforms, availableCount, totalPlatforms: platforms.length },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
