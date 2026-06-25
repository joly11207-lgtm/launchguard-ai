import { ValidationReport } from "@/types";
import { formatDate, cn } from "@/lib/utils";

interface ReportMetadataProps {
  report: ValidationReport;
}

function computeDataMode(report: ValidationReport): "live" | "partial" | "mock" {
  const live = report.agentResults.filter((r) => !r.isMock).length;
  const total = report.agentResults.length;
  if (live === 0) return "mock";
  if (live === total) return "live";
  return "partial";
}

const dataModeConfig = {
  live: { label: "Fully Live", color: "text-emerald-400", dot: "bg-emerald-400", badge: "bg-emerald-500/10 border-emerald-500/25" },
  partial: { label: "Partial Live", color: "text-sky-400", dot: "bg-sky-400", badge: "bg-sky-500/10 border-sky-500/25" },
  mock: { label: "Mock Mode", color: "text-amber-400", dot: "bg-amber-400", badge: "bg-amber-500/10 border-amber-500/25" },
};

export default function ReportMetadata({ report }: ReportMetadataProps) {
  const dataMode = computeDataMode(report);
  const cfg = dataModeConfig[dataMode];
  const liveCount = report.agentResults.filter((r) => !r.isMock).length;
  const totalCount = report.agentResults.length;

  const fields = [
    { label: "Workflow", value: report.workflowName },
    { label: "Generated", value: formatDate(report.createdAt) },
    { label: "Completed", value: formatDate(report.completedAt) },
    { label: "Agents Run", value: `${totalCount} agents (${liveCount} live, ${totalCount - liveCount} mock)` },
    { label: "Report ID", value: report.id, mono: true },
  ];

  return (
    <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-5 print:border-zinc-300">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">Report Details</h3>
        <span className={cn(
          "inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full border font-medium",
          cfg.badge, cfg.color
        )}>
          <span className={cn("w-1.5 h-1.5 rounded-full", cfg.dot)} />
          {cfg.label}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
        {fields.map((f) => (
          <div key={f.label} className="flex items-start gap-2">
            <span className="text-xs text-zinc-600 shrink-0 w-24">{f.label}</span>
            <span className={cn("text-xs text-zinc-400", f.mono && "font-mono")}>{f.value}</span>
          </div>
        ))}

        {/* Agents list */}
        <div className="sm:col-span-2 flex items-start gap-2 pt-1">
          <span className="text-xs text-zinc-600 shrink-0 w-24">Agents</span>
          <div className="flex flex-wrap gap-1">
            {report.agentResults.map((r) => (
              <span
                key={r.agentId}
                className={cn(
                  "text-xs px-1.5 py-0.5 rounded border",
                  r.isMock
                    ? "bg-amber-500/8 border-amber-500/20 text-amber-500/70"
                    : "bg-emerald-500/8 border-emerald-500/20 text-emerald-500/80"
                )}
              >
                {r.agentName}
              </span>
            ))}
          </div>
        </div>
      </div>

      {dataMode === "mock" && (
        <p className="mt-3 pt-3 border-t border-zinc-800/40 text-xs text-zinc-600">
          This report used mock data. Configure API keys in{" "}
          <code className="bg-zinc-800 px-1 rounded">.env.local</code> to run with live data.
        </p>
      )}
    </div>
  );
}
