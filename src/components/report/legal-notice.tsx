import { ValidationReport } from "@/types";

interface LegalNoticeProps {
  report: ValidationReport;
}

export default function LegalNotice({ report }: LegalNoticeProps) {
  const hasLegalAgents = report.agentResults.some(
    (r) => r.agentId === "trademark" || r.agentId === "patent"
  );

  return (
    <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-xl p-5 print:border-zinc-300">
      <div className="flex items-start gap-3">
        <span className="text-zinc-500 shrink-0 text-base mt-0.5">⚖</span>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">Legal Disclaimer</p>
          <p className="text-xs text-zinc-600 leading-relaxed">{report.disclaimer}</p>

          {hasLegalAgents && (
            <p className="text-xs text-zinc-600 leading-relaxed">
              <strong className="text-zinc-500">Trademark &amp; Patent Screening:</strong> Results from
              the Trademark Agent and Patent Agent are based on automated public web searches and are{" "}
              <strong className="text-zinc-500">preliminary screening only</strong> — not a legal opinion,
              not a trademark clearance search, and not a freedom-to-operate analysis. Always consult a
              qualified trademark or patent attorney before making any business, branding, or product
              decisions.
            </p>
          )}

          {report.mockMode && (
            <p className="text-xs text-amber-500/70">
              ⚠ This report contains mock/demo data. Configure API keys in{" "}
              <code className="bg-zinc-800 px-1 py-0.5 rounded">env.local</code> for live validation
              results.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
