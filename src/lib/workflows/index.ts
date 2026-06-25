import { Workflow } from "@/types";

export const WORKFLOWS: Workflow[] = [
  {
    id: "saas-launch",
    name: "SaaS Launch",
    description: "Complete validation for software-as-a-service products. Covers brand, legal, technical, and market dimensions.",
    icon: "⚡",
    tags: ["SaaS", "Software", "Startup"],
    agents: [
      { agentId: "brand", enabled: true, required: false },
      { agentId: "domain", enabled: true, required: false },
      { agentId: "trademark", enabled: true, required: false },
      { agentId: "github", enabled: true, required: false },
      { agentId: "product-hunt", enabled: true, required: false },
      { agentId: "google-search", enabled: true, required: false },
      { agentId: "seo", enabled: true, required: false },
      { agentId: "social-handle", enabled: true, required: false },
    ],
  },
  {
    id: "amazon-seller",
    name: "Amazon Seller",
    description: "Validate product ideas for Amazon FBA/FBM sellers. Focus on IP protection and market viability.",
    icon: "📦",
    tags: ["Amazon", "E-commerce", "Physical Products"],
    agents: [
      { agentId: "brand", enabled: true, required: false },
      { agentId: "trademark", enabled: true, required: false },
      { agentId: "patent", enabled: true, required: false },
      { agentId: "google-search", enabled: true, required: false },
      { agentId: "language-risk", enabled: true, required: false },
    ],
  },
  {
    id: "global-brand",
    name: "Global Brand",
    description: "Full international brand validation including language risk, trademark protection, and global domain strategy.",
    icon: "🌍",
    tags: ["Brand", "International", "Marketing"],
    agents: [
      { agentId: "brand", enabled: true, required: false },
      { agentId: "trademark", enabled: true, required: false },
      { agentId: "domain", enabled: true, required: false },
      { agentId: "social-handle", enabled: true, required: false },
      { agentId: "language-risk", enabled: true, required: false },
      { agentId: "google-search", enabled: true, required: false },
    ],
  },
  {
    id: "startup-idea",
    name: "Startup Idea",
    description: "Rapid market validation for early-stage startup ideas. Assess competitors, SEO potential, and go-to-market fit.",
    icon: "💡",
    tags: ["Startup", "Idea Validation", "MVP"],
    agents: [
      { agentId: "google-search", enabled: true, required: false },
      { agentId: "competitor", enabled: true, required: false },
      { agentId: "seo", enabled: true, required: false },
      { agentId: "brand", enabled: true, required: false },
      { agentId: "domain", enabled: true, required: false },
      { agentId: "trademark", enabled: true, required: false },
    ],
  },
  {
    id: "mobile-app",
    name: "Mobile App",
    description: "Validate mobile app ideas against app store trends, competitor landscape, and discoverability.",
    icon: "📱",
    tags: ["Mobile", "App Store", "iOS", "Android"],
    agents: [
      { agentId: "brand", enabled: true, required: false },
      { agentId: "trademark", enabled: true, required: false },
      { agentId: "competitor", enabled: true, required: false },
      { agentId: "google-search", enabled: true, required: false },
      { agentId: "social-handle", enabled: true, required: false },
      { agentId: "seo", enabled: true, required: false },
    ],
  },
  {
    id: "custom",
    name: "Custom Workflow",
    description: "Build your own validation suite. Select any combination of agents to fit your specific needs.",
    icon: "🎛",
    tags: ["Custom", "Flexible"],
    isCustom: true,
    agents: [],
  },
];

export function getWorkflow(id: string): Workflow | undefined {
  return WORKFLOWS.find((w) => w.id === id);
}

export function getDefaultWorkflow(): Workflow {
  return WORKFLOWS[0];
}
