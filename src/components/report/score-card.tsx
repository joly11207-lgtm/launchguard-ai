"use client";

import { Verdict } from "@/types";
import { verdictLabel, scoreColor } from "@/lib/utils";
import { useEffect, useState } from "react";

interface ScoreCardProps {
  score: number;
  verdict: Verdict;
}

export default function ScoreCard({ score, verdict }: ScoreCardProps) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(t);
  }, []);

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (animated ? score / 100 : 0) * circumference;

  const ringColor = score >= 80 ? "#34d399" : score >= 60 ? "#fbbf24" : "#f43f5e";
  const bgColor = score >= 80 ? "rgba(52,211,153,0.05)" : score >= 60 ? "rgba(251,191,36,0.05)" : "rgba(244,63,94,0.05)";
  const borderColor = score >= 80 ? "rgba(52,211,153,0.2)" : score >= 60 ? "rgba(251,191,36,0.2)" : "rgba(244,63,94,0.2)";

  return (
    <div
      className="h-full rounded-2xl border p-6 flex flex-col items-center justify-center text-center"
      style={{ background: bgColor, borderColor }}
    >
      <div className="relative w-32 h-32 mb-4">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold ${scoreColor(score)}`}>{score}</span>
          <span className="text-zinc-500 text-xs">/100</span>
        </div>
      </div>

      <div className="text-sm font-semibold text-zinc-200 mb-1">Overall Score</div>
      <div className={`text-xs font-medium ${scoreColor(score)}`}>{verdictLabel(verdict)}</div>
    </div>
  );
}
