import { Verdict } from "@/types";
import { verdictLabel, verdictBg, verdictColor } from "@/lib/utils";

interface VerdictBannerProps {
  verdict: Verdict;
  summary: string;
  productName?: string;
}

const verdictIcon: Record<Verdict, string> = {
  ready: "✓",
  caution: "⚠",
  "high-risk": "✕",
};

export default function VerdictBanner({ verdict, summary, productName }: VerdictBannerProps) {
  return (
    <div className={`h-full rounded-2xl border p-6 ${verdictBg(verdict)}`}>
      <div className="flex items-start gap-3 mb-4">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
          verdict === "ready" ? "bg-emerald-500/20 text-emerald-400" :
          verdict === "caution" ? "bg-amber-500/20 text-amber-400" :
          "bg-rose-500/20 text-rose-400"
        }`}>
          {verdictIcon[verdict]}
        </div>
        <div>
          <div className="text-xs text-zinc-500 mb-0.5">Verdict</div>
          <div className={`text-lg font-bold ${verdictColor(verdict)}`}>
            {verdictLabel(verdict)}
          </div>
        </div>
      </div>

      <div>
        <div className="text-xs text-zinc-500 mb-2 font-medium uppercase tracking-wide">Executive Summary</div>
        <p className="text-sm text-zinc-300 leading-relaxed">{summary}</p>
      </div>

      {productName && (
        <div className="mt-4 pt-4 border-t border-zinc-700/40">
          <span className="text-xs text-zinc-500">Validated:</span>
          <span className="ml-2 text-xs font-semibold text-zinc-300">{productName}</span>
        </div>
      )}
    </div>
  );
}
