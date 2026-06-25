import { AgentDefinition, AgentResult, ValidationInput } from "@/types";
import { sleep, randomScore, randomDuration } from "@/lib/utils";

export const brandAgent: AgentDefinition = {
  id: "brand",
  name: "Brand Agent",
  description: "Analyzes brand name strength, memorability, and market fit.",
  icon: "✦",
  category: "brand",
  weight: 15,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    await sleep(randomDuration(800, 1800));
    const name = input.productName || input.businessIdea.split(" ")[0];
    const score = randomScore(60, 95);
    const status = score >= 80 ? "pass" : score >= 60 ? "warning" : "fail";

    return {
      agentId: "brand",
      agentName: "Brand Agent",
      score,
      status,
      executionStatus: "success",
      isMock: true,
      summary: `The brand name "${name}" scores ${score}/100 for market viability. The name is ${score >= 80 ? "strong, memorable, and distinctive" : "moderate with some naming conflicts"} in the ${input.targetMarket} market.`,
      evidence: [
        {
          title: "Name length analysis",
          source: "Brand Analysis Engine",
          snippet: `"${name}" is ${name.length <= 8 ? "short and easy to remember" : "slightly longer but still manageable"} at ${name.length} characters.`,
          relevance: "high",
        },
        {
          title: "Phonetic clarity",
          source: "Linguistic Analysis",
          snippet: `The name has clear pronunciation with ${score >= 75 ? "no ambiguity" : "minor pronunciation variations"}.`,
          relevance: "medium",
        },
        {
          title: "Market fit assessment",
          source: "Market Research DB",
          snippet: `Target audience (${input.targetAudience}) shows ${score >= 70 ? "strong" : "moderate"} affinity for this brand style.`,
          relevance: "high",
        },
      ],
      risks: score < 80 ? ["Name may conflict with existing brands in adjacent markets", "Domain availability may be limited"] : [],
      recommendations: [
        "Register the brand name in your target markets immediately",
        score < 80 ? "Consider alternative spellings to differentiate" : "The name is strong — proceed with trademark filing",
        "Create brand guidelines before launching",
      ],
      metadata: { nameLength: name.length, targetMarket: input.targetMarket },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
