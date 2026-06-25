export type AgentStatus = "pass" | "warning" | "fail" | "pending" | "skipped";

// Execution lifecycle — orthogonal to validation status
export type AgentExecutionStatus = "pending" | "running" | "success" | "failed";

export type Verdict = "ready" | "caution" | "high-risk";

export interface Evidence {
  title: string;
  source: string;
  url?: string;       // clickable source link
  snippet?: string;
  relevance: "high" | "medium" | "low";
}

export interface AgentResult {
  agentId: string;
  agentName: string;
  score: number; // 0-100
  status: AgentStatus;
  executionStatus: AgentExecutionStatus;
  isMock: boolean;        // true when API key is missing and mock data was used
  summary: string;
  evidence: Evidence[];
  risks: string[];
  recommendations: string[];
  metadata?: Record<string, unknown>;
  executedAt: string;
  durationMs: number;
  error?: string;         // populated when executionStatus === "failed"
}

export interface ValidationInput {
  productName?: string;
  businessIdea: string;
  targetMarket: string;
  targetAudience: string;
  workflowId: string;
  selectedAgentIds: string[];
}

export interface AgentDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: "brand" | "legal" | "market" | "tech" | "seo";
  weight: number; // contribution to final score
  hasVetoPower?: boolean;
  run(input: ValidationInput): Promise<AgentResult>;
}

export interface WorkflowAgent {
  agentId: string;
  enabled: boolean;
  required?: boolean;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  icon: string;
  agents: WorkflowAgent[];
  isCustom?: boolean;
  tags: string[];
}

export interface RiskItem {
  severity: "high" | "medium" | "low";
  category: string;
  description: string;
  agentId: string;
}

export interface ValidationReport {
  id: string;
  input: ValidationInput;
  workflowId: string;
  workflowName: string;
  overallScore: number;
  verdict: Verdict;
  executiveSummary: string;
  risks: RiskItem[];
  agentResults: AgentResult[];
  recommendations: string[];
  nextActions: string[];
  disclaimer: string;
  mockMode: boolean;      // true if any agent used mock data
  createdAt: string;
  completedAt: string;
}

export interface ReportSummary {
  id: string;
  productName?: string;
  businessIdea: string;
  workflowName: string;
  overallScore: number;
  verdict: Verdict;
  createdAt: string;
}
