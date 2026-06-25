import { AgentDefinition } from "@/types";
import { brandAgent } from "./brand-agent";
import { domainAgent } from "./domain-agent";
import { trademarkAgent } from "./trademark-agent";
import { patentAgent } from "./patent-agent";
import { googleSearchAgent } from "./google-search-agent";
import { competitorAgent } from "./competitor-agent";
import { seoAgent } from "./seo-agent";
import { githubAgent } from "./github-agent";
import { productHuntAgent } from "./producthunt-agent";
import { socialHandleAgent } from "./social-handle-agent";
import { languageRiskAgent } from "./language-risk-agent";

export const AGENTS: Record<string, AgentDefinition> = {
  brand: brandAgent,
  domain: domainAgent,
  trademark: trademarkAgent,
  patent: patentAgent,
  "google-search": googleSearchAgent,
  competitor: competitorAgent,
  seo: seoAgent,
  github: githubAgent,
  "product-hunt": productHuntAgent,
  "social-handle": socialHandleAgent,
  "language-risk": languageRiskAgent,
};

export function getAgent(id: string): AgentDefinition | undefined {
  return AGENTS[id];
}

export function getAllAgents(): AgentDefinition[] {
  return Object.values(AGENTS);
}

export {
  brandAgent,
  domainAgent,
  trademarkAgent,
  patentAgent,
  googleSearchAgent,
  competitorAgent,
  seoAgent,
  githubAgent,
  productHuntAgent,
  socialHandleAgent,
  languageRiskAgent,
};
