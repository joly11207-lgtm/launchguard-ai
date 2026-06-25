"use client";

import { useState } from "react";
import { ValidationReport } from "@/types";
import { downloadMarkdown } from "@/lib/export/report-markdown";
import { downloadJson } from "@/lib/export/report-json";
import { trackClient } from "@/lib/analytics-client";

interface ExportButtonsProps {
  report: ValidationReport;
}

type ExportState = "idle" | "md-done" | "json-done" | "link-done";

export default function ExportButtons({ report }: ExportButtonsProps) {
  const [state, setState] = useState<ExportState>("idle");

  const flash = (s: ExportState) => {
    setState(s);
    setTimeout(() => setState("idle"), 2000);
  };

  const handleMd = () => {
    downloadMarkdown(report);
    trackClient({ event: "report_exported", format: "markdown", reportId: report.id });
    flash("md-done");
  };

  const handleJson = () => {
    downloadJson(report);
    trackClient({ event: "report_exported", format: "json", reportId: report.id });
    flash("json-done");
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      flash("link-done");
    } catch {
      const url = window.location.href;
      const el = document.createElement("input");
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      flash("link-done");
    }
    trackClient({ event: "report_exported", format: "link", reportId: report.id });
  };

  const handlePrint = () => {
    trackClient({ event: "report_exported", format: "print", reportId: report.id });
    window.print();
  };

  const btnBase =
    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800/80 border border-zinc-700/50 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all print:hidden";

  return (
    <div className="flex items-center gap-2 flex-wrap print:hidden">
      {/* Copy Link */}
      <button onClick={handleCopyLink} className={btnBase} title="Copy shareable link">
        {state === "link-done" ? (
          <>
            <CheckIcon className="text-emerald-400" />
            <span className="text-emerald-400">Copied!</span>
          </>
        ) : (
          <>
            <LinkIcon />
            Copy Link
          </>
        )}
      </button>

      {/* Export MD */}
      <button onClick={handleMd} className={btnBase} title="Download Markdown report">
        {state === "md-done" ? (
          <>
            <CheckIcon className="text-emerald-400" />
            <span className="text-emerald-400">Downloaded</span>
          </>
        ) : (
          <>
            <DownloadIcon />
            .md
          </>
        )}
      </button>

      {/* Export JSON */}
      <button onClick={handleJson} className={btnBase} title="Download JSON data">
        {state === "json-done" ? (
          <>
            <CheckIcon className="text-emerald-400" />
            <span className="text-emerald-400">Downloaded</span>
          </>
        ) : (
          <>
            <DownloadIcon />
            .json
          </>
        )}
      </button>

      {/* Print / PDF */}
      <button onClick={handlePrint} className={btnBase} title="Print or save as PDF">
        <PrintIcon />
        Print / PDF
      </button>
    </div>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={`w-3.5 h-3.5 ${className ?? ""}`} viewBox="0 0 16 16" fill="none">
      <path d="M3 8l4 4 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
      <path d="M8 2v8m0 0L5 7m3 3l3-3M2 12v1a1 1 0 001 1h10a1 1 0 001-1v-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
      <path d="M6.5 9.5a3.5 3.5 0 005 0l2-2a3.5 3.5 0 00-5-5l-1 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 6.5a3.5 3.5 0 00-5 0l-2 2a3.5 3.5 0 005 5l1-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
      <path d="M4 6V2h8v4M4 12H3a1 1 0 01-1-1V7a1 1 0 011-1h10a1 1 0 011 1v4a1 1 0 01-1 1h-1m-8 0v2h8v-2M4 12h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
