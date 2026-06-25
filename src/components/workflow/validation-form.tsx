"use client";

import { useState } from "react";
import { ValidationInput } from "@/types";
import { cn } from "@/lib/utils";

interface ValidationFormProps {
  onSubmit: (input: Omit<ValidationInput, "workflowId" | "selectedAgentIds">) => void;
  isSubmitting: boolean;
  disabled: boolean;
  agentCount: number;
}

export default function ValidationForm({ onSubmit, isSubmitting, disabled, agentCount }: ValidationFormProps) {
  const [form, setForm] = useState({
    productName: "",
    businessIdea: "",
    targetMarket: "",
    targetAudience: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.businessIdea.trim() || !form.targetMarket.trim() || !form.targetAudience.trim()) return;
    onSubmit(form);
  };

  const isFormValid = form.businessIdea.trim() && form.targetMarket.trim() && form.targetAudience.trim() && !disabled;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="mb-1">
        <h4 className="text-sm font-medium text-zinc-300 mb-4">Validation Details</h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Product / Brand Name <span className="text-zinc-600">(optional)</span>
          </label>
          <input
            type="text"
            value={form.productName}
            onChange={(e) => setForm({ ...form, productName: e.target.value })}
            placeholder="e.g. LaunchGuard"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Target Market <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={form.targetMarket}
            onChange={(e) => setForm({ ...form, targetMarket: e.target.value })}
            placeholder="e.g. SaaS, E-commerce, Healthcare"
            required
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-400 mb-1.5">
          Business Idea <span className="text-rose-400">*</span>
        </label>
        <textarea
          value={form.businessIdea}
          onChange={(e) => setForm({ ...form, businessIdea: e.target.value })}
          placeholder="Describe your business idea in detail. What problem does it solve? What's your unique value proposition?"
          required
          rows={3}
          className={cn(inputClass, "resize-none")}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-400 mb-1.5">
          Target Audience <span className="text-rose-400">*</span>
        </label>
        <input
          type="text"
          value={form.targetAudience}
          onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
          placeholder="e.g. Indie hackers, B2B SaaS founders, Amazon FBA sellers"
          required
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={!isFormValid || isSubmitting}
        className={cn(
          "w-full py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-200",
          isFormValid && !isSubmitting
            ? "bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20"
            : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
        )}
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Running {agentCount} agent{agentCount !== 1 ? "s" : ""}...
          </span>
        ) : (
          `Start Validation${agentCount > 0 ? ` · ${agentCount} agent${agentCount !== 1 ? "s" : ""}` : ""}`
        )}
      </button>

      {disabled && (
        <p className="text-center text-xs text-zinc-600">Select at least one agent above to proceed</p>
      )}
    </form>
  );
}

const inputClass =
  "w-full px-3 py-2.5 rounded-lg bg-zinc-800/80 border border-zinc-700/60 text-zinc-100 text-sm placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/50 transition-all";
