import { ValidationReport, Verdict } from "@/types";
import { verdictLabel, verdictColor, cn } from "@/lib/utils";

interface DecisionBoxProps {
  report: ValidationReport;
}

function computeConfidence(report: ValidationReport): number {
  const liveCount = report.agentResults.filter((r) => !r.isMock).length;
  const total = report.agentResults.length;
  const liveRatio = total > 0 ? liveCount / total : 0;

  const legalConfidences = report.agentResults
    .filter((r) => r.agentId === "trademark" || r.agentId === "patent")
    .map((r) => r.metadata?.confidence)
    .filter((c): c is number => typeof c === "number");

  const base = Math.round(45 + liveRatio * 30 + Math.min(report.overallScore / 10, 15));

  if (legalConfidences.length > 0) {
    const avgLegal = legalConfidences.reduce((a, b) => a + b, 0) / legalConfidences.length;
    return Math.min(Math.round((base + avgLegal) / 2), 96);
  }

  return Math.min(base, 90);
}

function getBiggestBlocker(report: ValidationReport): string {
  const high = report.risks.find((r) => r.severity === "high");
  if (high) return `${high.category}: ${high.description}`;
  const med = report.risks.find((r) => r.severity === "medium");
  if (med) return med.description;
  return "No critical blockers detected";
}

const verdictBorderColor: Record<Verdict, string> = {
  ready: "border-emerald-500/40",
  caution: "border-amber-500/40",
  "high-risk": "border-rose-500/40",
};

const verdictGlow: Record<Verdict, string> = {
  ready: "shadow-[0_0_30px_-8px_rgba(52,211,153,0.25)]",
  caution: "shadow-[0_0_30px_-8px_rgba(251,191,36,0.25)]",
  "high-risk": "shadow-[0_0_30px_-8px_rgba(244,63,94,0.25)]",
};

export default function DecisionBox({ report }: DecisionBoxProps) {
  const confidence = computeConfidence(report);
  const biggestBlocker = getBiggestBlocker(report);
  const nextStep = report.nextActions[0] ?? "Review recommendations below";

  return (
    <div
      className={cn(
        "rounded-2xl border bg-zinc-900/80 p-6 print:shadow-none",
        verdictBorderColor[report.verdict],
        verdictGlow[report.verdict]
      )}
    >
      <div className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-4">
        Decision Summary
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Verdict */}
        <div className="col-span-2 md:col-span-1">
          <div className="text-xs text-zinc-600 mb-1">Verdict</div>
          <div className={cn("text-lg font-bold leading-tight", verdictColor(report.verdict))}>
            {verdictLabel(report.verdict)}
          </div>
        </div>

        {/* Confidence */}
        <div>
          <div className="text-xs text-zinc-600 mb-1">Confidence</div>
          <div className={cn(
            "text-lg font-bold",
            confidence >= 70 ? "text-emerald-400" : confidence >= 50 ? "text-amber-400" : "text-zinc-400"
          )}>
            {confidence}%
          </div>
        </div>

        {/* Biggest Blocker */}
        <div className="col-span-2">
          <div className="text-xs text-zinc-600 mb-1">Biggest Blocker</div>
          <p className="text-sm text-zinc-300 leading-snug line-clamp-2">{biggestBlocker}</p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-zinc-800/60">
        <div className="text-xs text-zinc-600 mb-1.5">Recommended Next Step</div>
        <p className="text-sm text-zinc-200 font-medium">{nextStep}</p>
      </div>
    </div>
  );
}
