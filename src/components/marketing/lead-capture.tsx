"use client";

import { useState } from "react";
import { trackClient } from "@/lib/analytics-client";

interface LeadCaptureProps {
  source?: string;
}

export default function LeadCapture({ source = "homepage" }: LeadCaptureProps) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Enter a valid email address");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? "Something went wrong");
      }

      trackClient({ event: "email_captured", source });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-2 py-3">
        <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-sm">
          ✓
        </div>
        <p className="text-sm font-medium text-emerald-400">You&apos;re on the list!</p>
        <p className="text-xs text-zinc-500">We&apos;ll notify you about pro features and updates.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(""); }}
          placeholder="you@example.com"
          disabled={loading}
          className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700/60 text-zinc-100 text-sm placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/50 transition-all disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "..." : "Join Beta"}
        </button>
      </form>
      {error && <p className="text-xs text-rose-400 mt-1.5 text-center">{error}</p>}
      <p className="text-xs text-zinc-600 mt-2 text-center">No spam. Unsubscribe anytime.</p>
    </div>
  );
}
