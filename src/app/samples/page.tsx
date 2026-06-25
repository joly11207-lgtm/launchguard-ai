import Link from "next/link";
import { SAMPLE_REPORT_META } from "@/lib/sample-reports";

export const metadata = { title: "Sample Reports — LaunchGuard" };

const VERDICT_STYLES: Record<string, string> = {
  ready: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  caution: "bg-amber-500/10 border-amber-500/20 text-amber-400",
  "high-risk": "bg-rose-500/10 border-rose-500/20 text-rose-400",
};

const VERDICT_LABELS: Record<string, string> = {
  ready: "Ready to launch",
  caution: "Caution",
  "high-risk": "High risk",
};

export default function SamplesPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-4xl mx-auto px-4 pt-16 pb-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-zinc-100 mb-3">Sample reports</h1>
          <p className="text-zinc-500 max-w-xl mx-auto">
            See what a LaunchGuard validation report looks like. These are curated examples showing the range of outcomes: ready, caution, and high-risk.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SAMPLE_REPORT_META.map((s) => (
            <Link
              key={s.id}
              href={`/report/${s.id}`}
              className="group bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 hover:border-zinc-700/60 transition-colors flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-zinc-100 group-hover:text-white transition-colors">
                  {s.productName}
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${VERDICT_STYLES[s.verdict] ?? ""}`}>
                  {VERDICT_LABELS[s.verdict] ?? s.verdict}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex-1 h-1.5 rounded-full bg-zinc-800">
                    <div
                      className={`h-1.5 rounded-full ${s.score >= 75 ? "bg-emerald-500" : s.score >= 50 ? "bg-amber-500" : "bg-rose-500"}`}
                      style={{ width: `${s.score}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-zinc-300">{s.score}/100</span>
                </div>
                <p className="text-xs text-zinc-500">{s.description}</p>
              </div>
              <div className="text-xs text-violet-400 group-hover:text-violet-300 transition-colors mt-auto">
                View full report →
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
