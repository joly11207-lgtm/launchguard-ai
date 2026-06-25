"use client";

import { useState } from "react";
import { ValidationReport } from "@/types";
import { downloadMarkdown } from "@/lib/export/markdown";

interface ExportButtonProps {
  report: ValidationReport;
}

export default function ExportButton({ report }: ExportButtonProps) {
  const [done, setDone] = useState(false);

  const handleExport = () => {
    downloadMarkdown(report);
    setDone(true);
    setTimeout(() => setDone(false), 2000);
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800/80 border border-zinc-700/50 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all"
    >
      {done ? (
        <>
          <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 16 16" fill="none">
            <path d="M3 8l4 4 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-emerald-400">Downloaded</span>
        </>
      ) : (
        <>
          <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
            <path d="M8 2v8m0 0L5 7m3 3l3-3M2 12v1a1 1 0 001 1h10a1 1 0 001-1v-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Export .md
        </>
      )}
    </button>
  );
}
