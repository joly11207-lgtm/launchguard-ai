import { ValidationReport } from "@/types";
import { verdictLabel, formatDate } from "@/lib/utils";

export function reportToMarkdown(report: ValidationReport): string {
  const name = report.input.productName ? `"${report.input.productName}"` : "Validation Report";
  const lines: string[] = [];

  // Header
  lines.push(`# LaunchGuard AI — Due Diligence Report`);
  lines.push(`## ${name}`);
  lines.push("");
  lines.push(`| Field | Value |`);
  lines.push(`|---|---|`);
  lines.push(`| Workflow | ${report.workflowName} |`);
  lines.push(`| Generated | ${formatDate(report.createdAt)} |`);
  lines.push(`| Data Mode | ${report.mockMode ? "Mock (demo data — configure API keys for live results)" : "Live API data"} |`);
  lines.push(`| Agents Run | ${report.agentResults.length} |`);
  lines.push(`| Report ID | \`${report.id}\` |`);
  lines.push("");
  lines.push("---");
  lines.push("");

  // Decision Box
  lines.push("## Decision Summary");
  lines.push("");
  const highRisks = report.risks.filter((r) => r.severity === "high");
  const biggestBlocker =
    highRisks.length > 0
      ? `${highRisks[0].category}: ${highRisks[0].description}`
      : report.risks.find((r) => r.severity === "medium")?.description ?? "No critical blockers detected";
  const nextStep = report.nextActions[0] ?? "Review all recommendations below";

  lines.push(`**Verdict:** ${verdictLabel(report.verdict)}  `);
  lines.push(`**Score:** ${report.overallScore}/100  `);
  lines.push(`**Biggest Blocker:** ${biggestBlocker}  `);
  lines.push(`**Recommended Next Step:** ${nextStep}  `);
  lines.push("");

  // Executive Summary
  lines.push("## Executive Summary");
  lines.push("");
  lines.push(report.executiveSummary);
  lines.push("");

  // Key Risks
  if (report.risks.length > 0) {
    lines.push("## Key Risks");
    lines.push("");
    const high = report.risks.filter((r) => r.severity === "high");
    const medium = report.risks.filter((r) => r.severity === "medium");
    const low = report.risks.filter((r) => r.severity === "low");

    if (high.length > 0) {
      lines.push("### 🔴 High Severity");
      for (const r of high) {
        lines.push(`- **${r.category}:** ${r.description}`);
      }
      lines.push("");
    }
    if (medium.length > 0) {
      lines.push("### 🟡 Medium Severity");
      for (const r of medium) {
        lines.push(`- **${r.category}:** ${r.description}`);
      }
      lines.push("");
    }
    if (low.length > 0) {
      lines.push("### 🟢 Low Severity");
      for (const r of low) {
        lines.push(`- **${r.category}:** ${r.description}`);
      }
      lines.push("");
    }
  }

  // Legal Screening
  const legalAgents = report.agentResults.filter((r) => r.agentId === "trademark" || r.agentId === "patent");
  if (legalAgents.length > 0) {
    lines.push("## Legal Screening");
    lines.push("");
    lines.push("> ⚖ *Preliminary screening only. Results are not legal advice. Always consult a qualified attorney.*");
    lines.push("");
    for (const result of legalAgents) {
      const confidence = typeof result.metadata?.confidence === "number" ? result.metadata.confidence : null;
      const statusIcon = result.status === "pass" ? "✅" : result.status === "warning" ? "⚠️" : "❌";
      lines.push(`### ${statusIcon} ${result.agentName}`);
      lines.push(`**Score:** ${result.score}/100${confidence !== null ? ` | **Confidence:** ${confidence}%` : ""}  `);
      lines.push(result.summary);
      lines.push("");
      if (result.evidence.filter((e) => e.source !== "LaunchGuard AI").length > 0) {
        lines.push("**Evidence:**");
        for (const ev of result.evidence.filter((e) => e.source !== "LaunchGuard AI")) {
          const link = ev.url ? `[${ev.title}](${ev.url})` : ev.title;
          lines.push(`- ${link} *(${ev.source})*${ev.snippet ? `: ${ev.snippet.slice(0, 120)}` : ""}`);
        }
        lines.push("");
      }
    }
  }

  // Competitive Landscape
  const compAgents = report.agentResults.filter((r) =>
    ["competitor", "google-search", "producthunt", "seo"].includes(r.agentId)
  );
  if (compAgents.length > 0) {
    lines.push("## Competitive Landscape");
    lines.push("");
    for (const result of compAgents) {
      const statusIcon = result.status === "pass" ? "✅" : result.status === "warning" ? "⚠️" : "❌";
      lines.push(`### ${statusIcon} ${result.agentName}`);
      lines.push(`**Score:** ${result.score}/100  `);
      lines.push(result.summary);
      lines.push("");
    }
  }

  // Evidence by Agent
  lines.push("## Evidence by Agent");
  lines.push("");
  for (const result of report.agentResults) {
    const realEvidence = result.evidence.filter((e) => e.source !== "LaunchGuard AI");
    if (realEvidence.length === 0) continue;
    lines.push(`### ${result.agentName}`);
    for (const ev of realEvidence) {
      const link = ev.url ? `[${ev.title}](${ev.url})` : ev.title;
      lines.push(`- **[${ev.relevance.toUpperCase()}]** ${link} — *${ev.source}*`);
      if (ev.snippet) lines.push(`  > ${ev.snippet.slice(0, 150)}`);
    }
    lines.push("");
  }

  // Recommendations
  if (report.recommendations.length > 0) {
    lines.push("## Recommendations");
    lines.push("");
    report.recommendations.forEach((r, i) => {
      lines.push(`${i + 1}. ${r}`);
    });
    lines.push("");
  }

  // Next Actions
  if (report.nextActions.length > 0) {
    lines.push("## Recommended Next Actions");
    lines.push("");
    for (const a of report.nextActions) {
      lines.push(`- [ ] ${a}`);
    }
    lines.push("");
  }

  // Appendix — full agent results
  lines.push("## Appendix: Full Agent Results");
  lines.push("");
  for (const result of report.agentResults) {
    const statusIcon = result.status === "pass" ? "✅" : result.status === "warning" ? "⚠️" : result.status === "fail" ? "❌" : "⏭️";
    const mockTag = result.isMock ? " *(mock data)*" : " *(live data)*";
    lines.push(`### ${statusIcon} ${result.agentName}${mockTag}`);
    lines.push(`**Score:** ${result.score}/100 | **Status:** ${result.status.toUpperCase()} | **Duration:** ${result.durationMs}ms`);
    lines.push("");
    lines.push(result.summary);
    lines.push("");

    if (result.error) {
      lines.push(`> ⚠️ **Error:** ${result.error}`);
      lines.push("");
    }

    if (result.risks.length > 0) {
      lines.push("**Risks:**");
      for (const r of result.risks) lines.push(`- ${r}`);
      lines.push("");
    }

    if (result.recommendations.length > 0) {
      lines.push("**Recommendations:**");
      for (const r of result.recommendations) lines.push(`- ${r}`);
      lines.push("");
    }
  }

  // Footer
  lines.push("---");
  lines.push("");
  lines.push(`*${report.disclaimer}*`);
  lines.push("");
  lines.push(`*Generated by [LaunchGuard AI](https://launchguard.ai) · Report ID: \`${report.id}\` · ${formatDate(report.completedAt)}*`);

  return lines.join("\n");
}

export function downloadMarkdown(report: ValidationReport): void {
  const content = reportToMarkdown(report);
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const slug = (report.input.productName || "report").toLowerCase().replace(/\s+/g, "-");
  a.href = url;
  a.download = `launchguard-${slug}-${report.id.slice(0, 6)}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
