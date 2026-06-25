"use client";

import { useState } from "react";

const FAQ = [
  {
    q: "Is this legal advice?",
    a: "No. LaunchGuard is a preliminary research and screening tool, not a substitute for legal advice. Results are informational only. Always consult a licensed attorney before making trademark, patent, or IP-related decisions.",
  },
  {
    q: "Can it check trademarks?",
    a: "LaunchGuard runs a preliminary trademark screening using public search data from USPTO, EUIPO, and trademark databases. This is not a formal clearance search. A registered trademark attorney must perform a proper clearance search before you rely on any results.",
  },
  {
    q: "Can it check patents?",
    a: "LaunchGuard runs a preliminary patent landscape scan to identify potential prior art and overlapping patent filings. This is not a freedom-to-operate (FTO) analysis. Only a registered patent attorney or agent can provide an FTO opinion.",
  },
  {
    q: "Does it replace an attorney?",
    a: "Absolutely not. LaunchGuard is designed to help founders do early-stage screening before investing in professional services — not to replace them. Think of it as a first pass that tells you where to focus your attorney's time.",
  },
  {
    q: "What data sources are used?",
    a: "LaunchGuard uses Serper (Google search), Domainr (domain availability), GitHub API (namespace conflicts), and public trademark/patent databases via web search. In mock mode, all results are deterministic simulations — no external APIs are called.",
  },
  {
    q: "What happens in mock mode?",
    a: "When API keys are not configured, LaunchGuard runs entirely on deterministic mock data. Results look realistic but are not real. Mock mode is clearly indicated on every report with a badge. Configure your API keys in .env.local to enable live data.",
  },
];

export default function FaqSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="max-w-3xl mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-zinc-100 mb-3">Frequently asked questions</h2>
        <p className="text-zinc-500">Answers to the most common questions about what LaunchGuard does — and doesn&apos;t — do.</p>
      </div>
      <div className="space-y-2">
        {FAQ.map((item, i) => (
          <div
            key={i}
            className="border border-zinc-800/60 rounded-xl overflow-hidden"
          >
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-zinc-800/30 transition-colors"
            >
              <span className="text-sm font-medium text-zinc-200">{item.q}</span>
              <span className="text-zinc-500 text-lg ml-4 shrink-0">{open === i ? "−" : "+"}</span>
            </button>
            {open === i && (
              <div className="px-5 pb-4 text-sm text-zinc-400 leading-relaxed border-t border-zinc-800/40 pt-3">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
