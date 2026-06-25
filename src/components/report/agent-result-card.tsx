"use client";

import { useState } from "react";
import { AgentResult, Evidence } from "@/types";
import { statusBg, scoreColor, cn } from "@/lib/utils";

interface AgentResultCardProps {
  result: AgentResult;
}

const execStatusConfig = {
  success: { label: "Live", color: "text-emerald-500", bg: "" },
  failed: { label: "Failed", color: "text-rose-400", bg: "bg-rose-500/10" },
  pending: { label: "Pending", color: "text-sky-400", bg: "" },
  running: { label: "Running", color: "text-sky-400", bg: "" },
};

function EvidenceItem({ ev }: { ev: Evidence }) {
  return (
    <div className="bg-zinc-800/40 rounded-lg p-3 border border-zinc-700/40">
      <div className="flex items-start justify-between gap-2 mb-1">
        {ev.url ? (
          <a
            href={ev.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-violet-400 hover:text-violet-300 underline underline-offset-2 transition-colors leading-tight"
          >
            {ev.title} ↗
          </a>
        ) : (
          <span className="text-xs font-medium text-zinc-300">{ev.title}</span>
        )}
        <span className={cn(
          "text-xs px-1 py-0.5 rounded shrink-0",
          ev.relevance === "high" ? "text-rose-400 bg-rose-500/10" :
          ev.relevance === "medium" ? "text-amber-400 bg-amber-500/10" :
          "text-zinc-500 bg-zinc-800"
        )}>
          {ev.relevance}
        </span>
      </div>
      {ev.snippet && <p className="text-xs text-zinc-500 mt-1">{ev.snippet}</p>}
      <div className="text-xs text-zinc-600 mt-1.5">{ev.source}</div>
    </div>
  );
}

export default function AgentResultCard({ result }: AgentResultCardProps) {
  const [expanded, setExpanded] = useState(false);
  const execCfg = execStatusConfig[result.executionStatus];
  const isFailed = result.executionStatus === "failed";
  const isLegalAgent = result.agentId === "trademark" || result.agentId === "patent";

  const confidence =
    isLegalAgent && result.metadata?.confidence != null
      ? (result.metadata.confidence as number)
      : null;

  const legalDisclaimer =
    isLegalAgent && typeof result.metadata?.legalDisclaimer === "string"
      ? result.metadata.legalDisclaimer
      : null;

  // Separate disclaimer evidence from regular evidence for legal agents
  const disclaimerEvidence = isLegalAgent
    ? result.evidence.filter((e) => e.source === "LaunchGuard AI")
    : [];
  const mainEvidence = isLegalAgent
    ? result.evidence.filter((e) => e.source !== "LaunchGuard AI")
    : result.evidence;

  return (
    <div className={cn(
      "border rounded-xl overflow-hidden",
      isFailed
        ? "bg-zinc-900/40 border-rose-500/20"
        : "bg-zinc-900/60 border-zinc-800/60"
    )}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 p-4 hover:bg-zinc-800/30 transition-colors text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-sm font-medium text-zinc-200">{result.agentName}</span>
            <span className={cn("text-xs px-1.5 py-0.5 rounded border font-medium", statusBg(result.status))}>
              {result.status.toUpperCase()}
            </span>
            {result.isMock && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500/80">
                Mock
              </span>
            )}
            {!result.isMock && !isFailed && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                Live
              </span>
            )}
            {isFailed && (
              <span className={cn("text-xs px-1.5 py-0.5 rounded border", execCfg.bg, execCfg.color, "border-rose-500/20")}>
                {execCfg.label}
              </span>
            )}
            {confidence !== null && (
              <span className={cn(
                "text-xs px-1.5 py-0.5 rounded border font-medium",
                confidence >= 70
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                  : confidence >= 45
                  ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                  : "bg-zinc-800 border-zinc-700 text-zinc-500"
              )}>
                {confidence}% confidence
              </span>
            )}
            {isLegalAgent && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/20 text-sky-400">
                Preliminary
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500 line-clamp-2">{result.summary}</p>
        </div>

        <div className="shrink-0 text-right">
          <div className={`text-2xl font-bold ${isFailed ? "text-zinc-600" : scoreColor(result.score)}`}>
            {isFailed ? "—" : result.score}
          </div>
          <div className="text-xs text-zinc-600">/100</div>
        </div>

        <svg
          className={cn("w-4 h-4 text-zinc-600 transition-transform shrink-0", expanded && "rotate-180")}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Score bar */}
      {!isFailed && (
        <div className="h-0.5 bg-zinc-800/60 mx-4">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-700",
              result.score >= 80 ? "bg-emerald-400" : result.score >= 60 ? "bg-amber-400" : "bg-rose-400"
            )}
            style={{ width: `${result.score}%` }}
          />
        </div>
      )}

      {/* Expanded content */}
      {expanded && (
        <div className="p-4 border-t border-zinc-800/40 space-y-4">
          {/* Execution error */}
          {result.error && (
            <div className="bg-rose-500/8 border border-rose-500/20 rounded-lg p-3">
              <p className="text-xs font-medium text-rose-400 mb-0.5">Execution Error</p>
              <p className="text-xs text-zinc-500 font-mono">{result.error}</p>
            </div>
          )}

          {/* Legal disclaimer banner for legal agents */}
          {legalDisclaimer && (
            <div className="bg-sky-500/8 border border-sky-500/20 rounded-lg p-3">
              <p className="text-xs font-semibold text-sky-400 mb-1">⚖ Preliminary Screening Only</p>
              <p className="text-xs text-zinc-500">{legalDisclaimer}</p>
            </div>
          )}

          {result.risks.length > 0 && (
            <div>
              <div className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-2">Risks</div>
              <ul className="space-y-1.5">
                {result.risks.map((risk, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-zinc-400">
                    <span className="text-rose-400 shrink-0 mt-0.5">▸</span>
                    {risk}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.recommendations.length > 0 && (
            <div>
              <div className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-2">Recommendations</div>
              <ul className="space-y-1.5">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-zinc-400">
                    <span className="text-emerald-400 shrink-0 mt-0.5">✓</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {mainEvidence.length > 0 && (
            <div>
              <div className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-2">
                Evidence ({mainEvidence.length})
              </div>
              <div className="space-y-2">
                {mainEvidence.map((ev, i) => (
                  <EvidenceItem key={i} ev={ev} />
                ))}
              </div>
            </div>
          )}

          {/* Disclaimer evidence items (shown last, styled differently) */}
          {disclaimerEvidence.length > 0 && (
            <div className="space-y-2">
              {disclaimerEvidence.map((ev, i) => (
                <EvidenceItem key={i} ev={ev} />
              ))}
            </div>
          )}

          <div className="text-xs text-zinc-700 pt-1 border-t border-zinc-800/40">
            Executed in {result.durationMs}ms · {new Date(result.executedAt).toLocaleTimeString()}
            {result.isMock && " · Mock data"}
          </div>
        </div>
      )}
    </div>
  );
}
