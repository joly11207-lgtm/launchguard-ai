"use client";

import { Workflow } from "@/types";
import { cn } from "@/lib/utils";

interface WorkflowCardProps {
  workflow: Workflow;
  isSelected: boolean;
  onSelect: (workflow: Workflow) => void;
}

export default function WorkflowCard({ workflow, isSelected, onSelect }: WorkflowCardProps) {
  return (
    <button
      onClick={() => onSelect(workflow)}
      className={cn(
        "group relative w-full text-left p-5 rounded-xl border transition-all duration-200",
        "bg-zinc-900/60 hover:bg-zinc-900",
        isSelected
          ? "border-violet-500/60 bg-violet-950/20 shadow-lg shadow-violet-500/10"
          : "border-zinc-800/60 hover:border-zinc-700/60"
      )}
    >
      {isSelected && (
        <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-violet-400" />
      )}

      <div className="flex items-start gap-3 mb-3">
        <span className="text-2xl">{workflow.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-zinc-100 text-sm">{workflow.name}</div>
          {workflow.isCustom && (
            <span className="text-xs text-violet-400">Build your own</span>
          )}
        </div>
      </div>

      <p className="text-xs text-zinc-500 leading-relaxed mb-4">{workflow.description}</p>

      {!workflow.isCustom && (
        <div className="flex flex-wrap gap-1.5">
          {workflow.agents.slice(0, 4).map((a) => (
            <span
              key={a.agentId}
              className="px-2 py-0.5 rounded-md bg-zinc-800/80 border border-zinc-700/40 text-zinc-400 text-xs capitalize"
            >
              {a.agentId.replace("-", " ")}
            </span>
          ))}
          {workflow.agents.length > 4 && (
            <span className="px-2 py-0.5 rounded-md bg-zinc-800/80 border border-zinc-700/40 text-zinc-500 text-xs">
              +{workflow.agents.length - 4} more
            </span>
          )}
        </div>
      )}

      {workflow.isCustom && (
        <div className="flex items-center gap-2 text-zinc-500 text-xs">
          <span className="text-violet-400">+</span>
          Select any combination of agents
        </div>
      )}
    </button>
  );
}
