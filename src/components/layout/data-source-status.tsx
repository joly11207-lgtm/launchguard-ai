"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { ApiStatus } from "@/app/api/status/route";

interface StatusRowProps {
  label: string;
  value: string;
  live: boolean;
}

function StatusRow({ label, value, live }: StatusRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs text-zinc-500">{label}</span>
      <span className={cn(
        "text-xs font-medium flex items-center gap-1",
        live ? "text-emerald-400" : "text-amber-400"
      )}>
        <span className={cn("w-1.5 h-1.5 rounded-full", live ? "bg-emerald-400" : "bg-amber-400")} />
        {value}
      </span>
    </div>
  );
}

export default function DataSourceStatus() {
  const [status, setStatus] = useState<ApiStatus | null>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => null);
  }, []);

  if (!status) return null;

  const allLive =
    status.github === "live" &&
    status.search === "live" &&
    status.domain === "live" &&
    status.storage === "supabase" &&
    status.trademark === "live" &&
    status.patent === "live";

  const allMock =
    status.github === "mock" &&
    status.search === "mock" &&
    status.domain === "mock" &&
    status.storage === "memory" &&
    status.trademark === "mock" &&
    status.patent === "mock";

  return (
    <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">Data Sources</h3>
        <span className={cn(
          "text-xs px-2 py-0.5 rounded-full border font-medium",
          allLive
            ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
            : allMock
            ? "bg-amber-500/10 border-amber-500/25 text-amber-400"
            : "bg-sky-500/10 border-sky-500/25 text-sky-400"
        )}>
          {allLive ? "Fully Live" : allMock ? "Mock Mode" : "Partial Live"}
        </span>
      </div>
      <div className="space-y-2">
        <StatusRow label="GitHub" value={status.github === "live" ? "Live (token)" : "Mock (60 req/hr)"} live={status.github === "live"} />
        <StatusRow label="Search" value={status.search === "live" ? "Live (Serper)" : "Mock"} live={status.search === "live"} />
        <StatusRow label="Domain" value={status.domain === "live" ? "Live (Domainr)" : "Mock"} live={status.domain === "live"} />
        <StatusRow label="Storage" value={status.storage === "supabase" ? "Supabase" : "In-Memory"} live={status.storage === "supabase"} />
        <StatusRow label="Trademark Screening" value={status.trademark === "live" ? "Live (Serper)" : "Mock (preliminary)"} live={status.trademark === "live"} />
        <StatusRow label="Patent Screening" value={status.patent === "live" ? "Live (Serper)" : "Mock (preliminary)"} live={status.patent === "live"} />
      </div>
      {allMock && (
        <p className="text-xs text-zinc-600 mt-3 pt-3 border-t border-zinc-800/60">
          Configure API keys in <code className="bg-zinc-800 px-1 rounded">.env.local</code> for live data.
          See <a href="https://github.com/joly11207-lgtm/founder-validation-copilot#environment-variables" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300 underline underline-offset-2">README</a> for setup.
        </p>
      )}
    </div>
  );
}
