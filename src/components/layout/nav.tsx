"use client";

import Link from "next/link";

const isLive = !!(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Nav() {
  return (
    <nav className="fixed top-0 inset-x-0 z-50 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center text-white text-xs font-bold">
            LG
          </div>
          <span className="font-bold text-zinc-100 text-sm group-hover:text-violet-400 transition-colors">
            LaunchGuard AI
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/samples" className="hidden sm:block text-zinc-500 hover:text-zinc-300 transition-colors text-xs">
            Examples
          </Link>
          <Link href="/pricing" className="hidden sm:block text-zinc-500 hover:text-zinc-300 transition-colors text-xs">
            Pricing
          </Link>
          <div className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-md border text-xs ${
            isLive
              ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
              : "bg-zinc-800/60 border-zinc-700/50 text-zinc-400"
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-emerald-400 pulse-dot" : "bg-amber-400"}`} />
            <span>{isLive ? "Live" : "Mock Mode"}</span>
          </div>
          <a
            href="https://github.com/joly11207-lgtm/founder-validation-copilot"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-500 hover:text-zinc-300 transition-colors text-xs"
          >
            GitHub
          </a>
        </div>
      </div>
    </nav>
  );
}
