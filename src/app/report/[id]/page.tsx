"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ValidationReport } from "@/types";
import { formatDate } from "@/lib/utils";
import Nav from "@/components/layout/nav";
import ScoreCard from "@/components/report/score-card";
import VerdictBanner from "@/components/report/verdict-banner";
import AgentResultCard from "@/components/report/agent-result-card";
import RiskBreakdown from "@/components/report/risk-breakdown";
import ReportRecommendations from "@/components/report/recommendations";
import DecisionBox from "@/components/report/decision-box";
import ReportMetadata from "@/components/report/report-metadata";
import EvidenceGroup from "@/components/report/evidence-group";
import ExportButtons from "@/components/report/export-buttons";
import LegalNotice from "@/components/report/legal-notice";
import ReportCta from "@/components/report/report-cta";

function SectionHeader({ title, count }: { title: string; count?: number }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <h2 className="text-base font-semibold text-zinc-200">{title}</h2>
      {count !== undefined && (
        <span className="text-xs px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-500">
          {count}
        </span>
      )}
    </div>
  );
}

export default function ReportPage() {
  const params = useParams();
  const router = useRouter();
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = params?.id as string;
    if (!id) return;
    fetch(`/api/reports/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Report not found");
        return res.json();
      })
      .then((data) => { setReport(data); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, [params?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 bg-grid">
        <Nav />
        <div className="pt-24 max-w-5xl mx-auto px-4">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-32 rounded-2xl shimmer" />)}
          </div>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-zinc-950 bg-grid">
        <Nav />
        <div className="pt-32 max-w-5xl mx-auto px-4 text-center">
          <div className="text-4xl mb-4">⚠</div>
          <h1 className="text-xl font-semibold text-zinc-300 mb-2">Report Not Found</h1>
          <p className="text-zinc-500 mb-6 text-sm">This report may have expired or doesn&apos;t exist.</p>
          <button
            onClick={() => router.push("/")}
            className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
          >
            Start New Validation
          </button>
        </div>
      </div>
    );
  }

  const failedAgents = report.agentResults.filter((r) => r.executionStatus === "failed");
  const legalAgents = report.agentResults.filter(
    (r) => r.agentId === "trademark" || r.agentId === "patent"
  );
  const competitiveAgents = report.agentResults.filter((r) =>
    ["competitor", "google-search", "producthunt", "seo"].includes(r.agentId)
  );
  const otherAgents = report.agentResults.filter(
    (r) =>
      !["trademark", "patent", "competitor", "google-search", "producthunt", "seo"].includes(r.agentId)
  );

  return (
    <div className="min-h-screen bg-zinc-950 bg-grid print:bg-white print:text-zinc-900">
      <Nav />

      <div className="pt-20 pb-16 max-w-5xl mx-auto px-4">

        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="py-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <button
                onClick={() => router.push("/")}
                className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors mb-3 flex items-center gap-1 print:hidden"
              >
                ← New Validation
              </button>
              <h1 className="text-2xl font-bold text-zinc-100 print:text-zinc-900">
                {report.input.productName ? `"${report.input.productName}"` : "Validation Report"}
              </h1>
              <p className="text-zinc-500 text-sm mt-1">
                {report.workflowName} · {formatDate(report.createdAt)}
              </p>
            </div>
            <ExportButtons report={report} />
          </div>

          {/* Privacy notice */}
          <div className="mt-3 flex items-center gap-1.5 text-xs text-zinc-600 print:hidden">
            <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M6 5.5v3M6 4h.01" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            Anyone with this link can view this report
          </div>
        </div>

        {/* ── Agent execution failure warning ─────────────────── */}
        {failedAgents.length > 0 && (
          <div className="mb-5 bg-amber-500/8 border border-amber-500/25 rounded-xl p-4 flex items-start gap-3">
            <span className="text-amber-400 shrink-0 text-lg">⚠</span>
            <div>
              <p className="text-sm font-medium text-amber-300">
                {failedAgents.length} agent{failedAgents.length > 1 ? "s" : ""} failed to execute
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">
                {failedAgents.map((a) => a.agentName).join(", ")} — excluded from scoring.
              </p>
            </div>
          </div>
        )}

        {/* ── Decision Box ─────────────────────────────────────── */}
        <div className="mb-6">
          <DecisionBox report={report} />
        </div>

        {/* ── Score + Verdict ───────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="md:col-span-1">
            <ScoreCard score={report.overallScore} verdict={report.verdict} />
          </div>
          <div className="md:col-span-2">
            <VerdictBanner
              verdict={report.verdict}
              summary={report.executiveSummary}
              productName={report.input.productName}
            />
          </div>
        </div>

        {/* ── Report Metadata ───────────────────────────────────── */}
        <div className="mb-6">
          <ReportMetadata report={report} />
        </div>

        {/* ── Key Risks ─────────────────────────────────────────── */}
        <div className="mb-6">
          <SectionHeader title="Key Risks" count={report.risks.length} />
          <RiskBreakdown risks={report.risks} />
        </div>

        {/* ── Legal Screening ───────────────────────────────────── */}
        {legalAgents.length > 0 && (
          <div className="mb-6">
            <SectionHeader title="Legal Screening" count={legalAgents.length} />
            <div className="bg-sky-500/5 border border-sky-500/20 rounded-xl p-4 mb-4">
              <p className="text-xs text-sky-300/80">
                ⚖ Preliminary screening only — not legal advice. Results are based on automated
                public web searches. Always consult a qualified attorney before making any business
                or filing decisions.
              </p>
            </div>
            <div className="space-y-4">
              {legalAgents.map((result) => (
                <AgentResultCard key={result.agentId} result={result} />
              ))}
            </div>
          </div>
        )}

        {/* ── Competitive Landscape ─────────────────────────────── */}
        {competitiveAgents.length > 0 && (
          <div className="mb-6">
            <SectionHeader title="Competitive Landscape" count={competitiveAgents.length} />
            <div className="space-y-4">
              {competitiveAgents.map((result) => (
                <AgentResultCard key={result.agentId} result={result} />
              ))}
            </div>
          </div>
        )}

        {/* ── Other Agents ──────────────────────────────────────── */}
        {otherAgents.length > 0 && (
          <div className="mb-6">
            <SectionHeader title="Brand &amp; Technical Checks" count={otherAgents.length} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {otherAgents.map((result) => (
                <AgentResultCard key={result.agentId} result={result} />
              ))}
            </div>
          </div>
        )}

        {/* ── Evidence by Agent ─────────────────────────────────── */}
        {(() => {
          const agentsWithEvidence = report.agentResults.filter(
            (r) => r.evidence.filter((e) => e.source !== "LaunchGuard AI").length > 0
          );
          if (agentsWithEvidence.length === 0) return null;
          return (
            <div className="mb-6">
              <SectionHeader title="Evidence by Agent" />
              <div className="space-y-6">
                {agentsWithEvidence.map((result) => (
                  <div key={result.agentId} className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-5">
                    <EvidenceGroup
                      evidence={result.evidence}
                      agentName={result.agentName}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* ── Recommended Next Actions ──────────────────────────── */}
        <div className="mb-6">
          <SectionHeader title="Recommended Next Actions" />
          <ReportRecommendations
            recommendations={report.recommendations}
            nextActions={report.nextActions}
          />
        </div>

        {/* ── CTA ───────────────────────────────────────────────── */}
        <div className="mb-6 print:hidden">
          <ReportCta reportName={report.input.productName ?? report.input.businessIdea} />
        </div>

        {/* ── Appendix ──────────────────────────────────────────── */}
        <details className="mb-6 print:open" open={false}>
          <summary className="text-sm font-semibold text-zinc-500 hover:text-zinc-300 cursor-pointer mb-4 select-none print:hidden">
            Appendix — All Agent Results ({report.agentResults.length})
          </summary>
          <div className="text-sm font-semibold text-zinc-500 mb-4 hidden print:block">
            Appendix — All Agent Results
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {report.agentResults.map((result) => (
              <AgentResultCard key={result.agentId} result={result} />
            ))}
          </div>
        </details>

        {/* ── Legal Notice ──────────────────────────────────────── */}
        <LegalNotice report={report} />
      </div>
    </div>
  );
}
