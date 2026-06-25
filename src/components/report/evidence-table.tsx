"use client";

import { useState } from "react";
import { Evidence } from "@/types";
import { cn } from "@/lib/utils";

interface EvidenceTableProps {
  evidence: Evidence[];
}

export default function EvidenceTable({ evidence }: EvidenceTableProps) {
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");

  const filtered = filter === "all" ? evidence : evidence.filter((e) => e.relevance === filter);

  return (
    <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-zinc-200">Evidence ({evidence.length})</h3>
        <div className="flex gap-1">
          {(["all", "high", "medium", "low"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-2 py-0.5 rounded text-xs transition-colors",
                filter === f ? "bg-zinc-700 text-zinc-200" : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-zinc-800/60">
              <th className="text-left py-2 pr-4 text-zinc-500 font-medium w-1/3">Title</th>
              <th className="text-left py-2 pr-4 text-zinc-500 font-medium w-1/4">Source</th>
              <th className="text-left py-2 pr-4 text-zinc-500 font-medium">Summary</th>
              <th className="text-right py-2 text-zinc-500 font-medium">Relevance</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((ev, i) => (
              <tr key={i} className="border-b border-zinc-800/40 last:border-0 hover:bg-zinc-800/20 transition-colors">
                <td className="py-2.5 pr-4">
                  {ev.url ? (
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-violet-400 hover:text-violet-300 font-medium truncate max-w-[160px] block underline underline-offset-2 transition-colors"
                    >
                      {ev.title} ↗
                    </a>
                  ) : (
                    <div className="text-zinc-300 font-medium truncate max-w-[160px]">{ev.title}</div>
                  )}
                </td>
                <td className="py-2.5 pr-4 text-zinc-500 truncate max-w-[140px]">{ev.source}</td>
                <td className="py-2.5 pr-4 text-zinc-500">{ev.snippet}</td>
                <td className="py-2.5 text-right">
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-xs",
                    ev.relevance === "high" ? "bg-rose-500/10 text-rose-400" :
                    ev.relevance === "medium" ? "bg-amber-500/10 text-amber-400" :
                    "bg-zinc-800 text-zinc-500"
                  )}>
                    {ev.relevance}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-6 text-zinc-600 text-xs">
            No evidence matching filter &quot;{filter}&quot;
          </div>
        )}
      </div>
    </div>
  );
}
