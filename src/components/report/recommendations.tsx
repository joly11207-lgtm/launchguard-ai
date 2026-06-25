interface ReportRecommendationsProps {
  recommendations: string[];
  nextActions: string[];
}

export default function ReportRecommendations({ recommendations, nextActions }: ReportRecommendationsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Recommendations */}
      <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-zinc-200 mb-4 flex items-center gap-2">
          <span className="text-violet-400">◆</span>
          Recommendations
        </h3>
        <ul className="space-y-2.5">
          {recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-400 text-xs flex items-center justify-center shrink-0 mt-0.5 font-medium">
                {i + 1}
              </span>
              <p className="text-xs text-zinc-400 leading-relaxed">{rec}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Next Actions */}
      <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-zinc-200 mb-4 flex items-center gap-2">
          <span className="text-sky-400">→</span>
          Next Actions
        </h3>
        <ul className="space-y-2.5">
          {nextActions.map((action, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="w-4 h-4 rounded border border-zinc-600 flex items-center justify-center shrink-0 mt-0.5">
                <span className="w-2 h-2 rounded-sm bg-sky-500/40" />
              </span>
              <p className="text-xs text-zinc-400 leading-relaxed">{action}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
