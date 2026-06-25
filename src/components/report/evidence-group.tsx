import { Evidence } from "@/types";
import { cn } from "@/lib/utils";

interface EvidenceGroupProps {
  evidence: Evidence[];
  agentName?: string;
}

const relevanceConfig = {
  high: { label: "High", color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/25" },
  medium: { label: "Medium", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/25" },
  low: { label: "Low", color: "text-zinc-500", bg: "bg-zinc-800 border-zinc-700" },
};

function EvidenceItem({ ev }: { ev: Evidence }) {
  const cfg = relevanceConfig[ev.relevance];
  return (
    <div className="bg-zinc-800/40 border border-zinc-700/40 rounded-lg p-3">
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="flex-1 min-w-0">
          {ev.url ? (
            <a
              href={ev.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-violet-400 hover:text-violet-300 underline underline-offset-2 transition-colors leading-tight break-words"
            >
              {ev.title} ↗
            </a>
          ) : (
            <span className="text-xs font-medium text-zinc-300">{ev.title}</span>
          )}
        </div>
        <span className={cn("text-xs px-1.5 py-0.5 rounded border shrink-0 font-medium", cfg.color, cfg.bg)}>
          {cfg.label}
        </span>
      </div>
      {ev.snippet && (
        <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed line-clamp-3">{ev.snippet}</p>
      )}
      <div className="text-xs text-zinc-600 mt-1.5 font-medium">{ev.source}</div>
    </div>
  );
}

export default function EvidenceGroup({ evidence, agentName }: EvidenceGroupProps) {
  // Filter out internal LaunchGuard AI disclaimer entries
  const realEvidence = evidence.filter((e) => e.source !== "LaunchGuard AI");

  if (realEvidence.length === 0) return null;

  const high = realEvidence.filter((e) => e.relevance === "high");
  const medium = realEvidence.filter((e) => e.relevance === "medium");
  const low = realEvidence.filter((e) => e.relevance === "low");

  const groups = [
    { label: "High Relevance", items: high, dot: "bg-rose-400" },
    { label: "Medium Relevance", items: medium, dot: "bg-amber-400" },
    { label: "Other", items: low, dot: "bg-zinc-600" },
  ].filter((g) => g.items.length > 0);

  return (
    <div>
      {agentName && (
        <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-3">{agentName}</h4>
      )}
      <div className="space-y-4">
        {groups.map((group) => (
          <div key={group.label}>
            <div className="flex items-center gap-2 mb-2">
              <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", group.dot)} />
              <span className="text-xs text-zinc-600 font-medium">
                {group.label} ({group.items.length})
              </span>
            </div>
            <div className="space-y-2 pl-3 border-l border-zinc-800/60">
              {group.items.map((ev, i) => (
                <EvidenceItem key={i} ev={ev} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
