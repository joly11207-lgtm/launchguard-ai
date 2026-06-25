import Link from "next/link";

interface ReportCtaProps {
  reportName: string;
}

export default function ReportCta({ reportName }: ReportCtaProps) {
  return (
    <section className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 mt-8">
      <h3 className="text-base font-semibold text-zinc-200 mb-1">What do you want to do next?</h3>
      <p className="text-xs text-zinc-500 mb-5">
        You validated <span className="text-zinc-300 font-medium">{reportName}</span>. Here are your next steps.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Link
          href="/"
          className="flex flex-col gap-1.5 p-4 rounded-xl bg-zinc-800/60 border border-zinc-700/50 hover:border-zinc-600/60 transition-colors group"
        >
          <span className="text-lg">🔍</span>
          <span className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">
            Check another name
          </span>
          <span className="text-xs text-zinc-500">Run validation on a different brand name</span>
        </Link>

        <Link
          href="/?depth=deep"
          className="flex flex-col gap-1.5 p-4 rounded-xl bg-violet-950/40 border border-violet-500/30 hover:border-violet-500/50 transition-colors group"
        >
          <span className="text-lg">🔬</span>
          <span className="text-sm font-medium text-violet-300 group-hover:text-violet-200 transition-colors">
            Run deeper scan
          </span>
          <span className="text-xs text-zinc-500">Deep Due Diligence with all 11 agents</span>
        </Link>

        <button
          onClick={() => window.print()}
          className="flex flex-col gap-1.5 p-4 rounded-xl bg-zinc-800/60 border border-zinc-700/50 hover:border-zinc-600/60 transition-colors text-left group"
        >
          <span className="text-lg">📄</span>
          <span className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">
            Export report
          </span>
          <span className="text-xs text-zinc-500">Save as PDF, Markdown, or JSON</span>
        </button>

        <Link
          href="/?workflow=custom"
          className="flex flex-col gap-1.5 p-4 rounded-xl bg-zinc-800/60 border border-zinc-700/50 hover:border-zinc-600/60 transition-colors group"
        >
          <span className="text-lg">⚙️</span>
          <span className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">
            Custom workflow
          </span>
          <span className="text-xs text-zinc-500">Choose which agents to run and in what order</span>
        </Link>
      </div>
    </section>
  );
}
