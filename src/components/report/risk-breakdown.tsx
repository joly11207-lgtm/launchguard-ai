import { RiskItem } from "@/types";
import { cn } from "@/lib/utils";

interface RiskBreakdownProps {
  risks: RiskItem[];
}

const severityConfig = {
  high: { label: "High Risk", color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/30", dot: "bg-rose-400" },
  medium: { label: "Medium", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/30", dot: "bg-amber-400" },
  low: { label: "Low", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30", dot: "bg-emerald-400" },
};

export default function RiskBreakdown({ risks }: RiskBreakdownProps) {
  const high = risks.filter((r) => r.severity === "high");
  const medium = risks.filter((r) => r.severity === "medium");
  const low = risks.filter((r) => r.severity === "low");

  if (risks.length === 0) {
    return (
      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-5 text-center">
        <div className="text-emerald-400 text-lg mb-2">✓</div>
        <div className="text-sm font-medium text-emerald-400">No risks identified</div>
        <div className="text-xs text-zinc-500 mt-1">All validation checks passed cleanly.</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-zinc-200">Risk Breakdown</h2>
        <div className="flex items-center gap-3 text-xs">
          {high.length > 0 && <span className="text-rose-400">{high.length} High</span>}
          {medium.length > 0 && <span className="text-amber-400">{medium.length} Medium</span>}
          {low.length > 0 && <span className="text-emerald-400">{low.length} Low</span>}
        </div>
      </div>

      <div className="space-y-2">
        {risks.map((risk, i) => {
          const cfg = severityConfig[risk.severity];
          return (
            <div
              key={i}
              className={cn("flex items-start gap-3 p-3 rounded-lg border", cfg.bg)}
            >
              <div className={cn("w-2 h-2 rounded-full mt-1 shrink-0", cfg.dot)} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn("text-xs font-medium", cfg.color)}>{cfg.label}</span>
                  <span className="text-zinc-600 text-xs">·</span>
                  <span className="text-xs text-zinc-500">{risk.category}</span>
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">{risk.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
