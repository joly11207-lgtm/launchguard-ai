"use client";

import { Workflow } from "@/types";
import { getAllAgents, getAgent } from "@/lib/agents";
import { cn } from "@/lib/utils";

interface AgentSelectorProps {
  workflow: Workflow;
  selectedAgentIds: string[];
  onChange: (ids: string[]) => void;
}

export default function AgentSelector({ workflow, selectedAgentIds, onChange }: AgentSelectorProps) {
  const allAgents = getAllAgents();
  const agentsToShow = workflow.isCustom
    ? allAgents
    : workflow.agents.map((wa) => getAgent(wa.agentId)).filter(Boolean);

  const toggle = (agentId: string) => {
    if (selectedAgentIds.includes(agentId)) {
      onChange(selectedAgentIds.filter((id) => id !== agentId));
    } else {
      onChange([...selectedAgentIds, agentId]);
    }
  };

  const selectAll = () => onChange(agentsToShow.map((a) => a!.id));
  const clearAll = () => onChange([]);

  const categoryColors: Record<string, string> = {
    brand: "bg-violet-500/10 border-violet-500/30 text-violet-400",
    legal: "bg-rose-500/10 border-rose-500/30 text-rose-400",
    market: "bg-sky-500/10 border-sky-500/30 text-sky-400",
    tech: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
    seo: "bg-amber-500/10 border-amber-500/30 text-amber-400",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-sm font-medium text-zinc-300">
            Validation Agents
            <span className="ml-2 text-xs text-zinc-500">
              ({selectedAgentIds.length} selected)
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={selectAll} className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
            Select all
          </button>
          <span className="text-zinc-700">·</span>
          <button onClick={clearAll} className="text-xs text-zinc-500 hover:text-zinc-400 transition-colors">
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {agentsToShow.map((agent) => {
          if (!agent) return null;
          const isSelected = selectedAgentIds.includes(agent.id);
          const catColor = categoryColors[agent.category] || categoryColors.market;

          return (
            <button
              key={agent.id}
              onClick={() => toggle(agent.id)}
              className={cn(
                "group flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                isSelected
                  ? "bg-violet-950/30 border-violet-500/40"
                  : "bg-zinc-800/40 border-zinc-700/40 hover:bg-zinc-800/80 hover:border-zinc-600/60"
              )}
            >
              {/* Checkbox */}
              <div className={cn(
                "w-4 h-4 rounded flex items-center justify-center border transition-all shrink-0",
                isSelected ? "bg-violet-500 border-violet-500" : "border-zinc-600 bg-transparent"
              )}>
                {isSelected && (
                  <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>

              <span className="text-base shrink-0">{agent.icon}</span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-200 truncate">{agent.name}</span>
                  {agent.hasVetoPower && (
                    <span className="text-xs px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-400 shrink-0">
                      Veto
                    </span>
                  )}
                </div>
                <span className="text-xs text-zinc-500 line-clamp-1">{agent.description}</span>
              </div>

              <span className={cn("text-xs px-1.5 py-0.5 rounded border shrink-0 hidden sm:block", catColor)}>
                {agent.category}
              </span>
            </button>
          );
        })}
      </div>

      {selectedAgentIds.length === 0 && (
        <p className="text-xs text-amber-400/80 mt-3 flex items-center gap-1">
          <span>⚠</span> Select at least one agent to run validation
        </p>
      )}
    </div>
  );
}
