"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { WORKFLOWS } from "@/lib/workflows";
import { ValidationInput, Workflow } from "@/types";
import Nav from "@/components/layout/nav";
import WorkflowCard from "@/components/workflow/workflow-card";
import ValidationForm from "@/components/workflow/validation-form";
import AgentSelector from "@/components/agents/agent-selector";
import DataSourceStatus from "@/components/layout/data-source-status";
import WhyValidate from "@/components/marketing/why-validate";
import OnboardingCopy from "@/components/marketing/onboarding-copy";
import PricingSection from "@/components/marketing/pricing-section";
import FaqSection from "@/components/marketing/faq-section";
import LeadCapture from "@/components/marketing/lead-capture";

export default function HomePage() {
  const router = useRouter();
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  const [selectedAgentIds, setSelectedAgentIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleWorkflowSelect = (workflow: Workflow) => {
    setSelectedWorkflow(workflow);
    if (!workflow.isCustom) {
      setSelectedAgentIds(workflow.agents.filter((a) => a.enabled).map((a) => a.agentId));
    } else {
      setSelectedAgentIds([]);
    }
    setTimeout(() => {
      document.getElementById("validation-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleSubmit = async (input: Omit<ValidationInput, "workflowId" | "selectedAgentIds">) => {
    if (!selectedWorkflow || selectedAgentIds.length === 0) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, workflowId: selectedWorkflow.id, selectedAgentIds }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `Server error ${res.status}`);
      }
      const report = await res.json();
      router.push(`/report/${report.id}`);
    } catch (err) {
      console.error(err);
      setSubmitError(err instanceof Error ? err.message : "Validation failed. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 bg-grid">
      <Nav />

      {/* Hero */}
      <section className="relative pt-24 pb-16 px-4 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(139,92,246,0.15), transparent)" }}
        />
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 pulse-dot" />
            AI-Powered Due Diligence Platform
          </div>

          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-5">
            <span className="gradient-text">LaunchGuard AI</span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-400 font-light mb-4">
            Validate before you build.
          </p>
          <p className="text-zinc-500 max-w-2xl mx-auto text-base leading-relaxed">
            Run 11 modular AI validation agents on your business idea — brand, trademarks, domains,
            competitors, SEO, patents, and more. Get a comprehensive due-diligence report in under 2 minutes.
          </p>

          <div className="flex flex-wrap justify-center gap-2 mt-8">
            {["Brand", "Trademark", "Domain", "SEO", "Patent", "Competitors", "GitHub", "Product Hunt", "Social Handles", "Language Risk"].map((tag) => (
              <span key={tag} className="px-3 py-1 rounded-full bg-zinc-800/80 border border-zinc-700/50 text-zinc-400 text-xs">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-5xl mx-auto px-4 mb-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: "11", label: "Validation Agents" },
            { value: "5+", label: "Workflow Templates" },
            { value: "360°", label: "Coverage" },
            { value: "<2min", label: "Full Report" },
          ].map((stat) => (
            <div key={stat.label} className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold gradient-text">{stat.value}</div>
              <div className="text-xs text-zinc-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow Selector */}
      <section className="max-w-6xl mx-auto px-4 mb-14">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-zinc-100">Choose a Workflow</h2>
          <p className="text-zinc-500 text-sm mt-1">Select a predefined validation suite or build your own.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {WORKFLOWS.map((workflow) => (
            <WorkflowCard
              key={workflow.id}
              workflow={workflow}
              isSelected={selectedWorkflow?.id === workflow.id}
              onSelect={handleWorkflowSelect}
            />
          ))}
        </div>
      </section>

      {/* Validation Form */}
      {selectedWorkflow && (
        <section id="validation-form" className="max-w-4xl mx-auto px-4 mb-20 animate-fade-in-up">
          <div className="mb-4">
            <DataSourceStatus />
          </div>
          <div className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">{selectedWorkflow.icon}</span>
              <div>
                <h3 className="text-lg font-semibold text-zinc-100">{selectedWorkflow.name}</h3>
                <p className="text-sm text-zinc-500">{selectedWorkflow.description}</p>
              </div>
            </div>

            <AgentSelector
              workflow={selectedWorkflow}
              selectedAgentIds={selectedAgentIds}
              onChange={setSelectedAgentIds}
            />

            <div className="mt-6 border-t border-zinc-800/60 pt-6">
              <ValidationForm
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                disabled={selectedAgentIds.length === 0}
                agentCount={selectedAgentIds.length}
              />
              {submitError && (
                <div className="mt-4 bg-rose-500/10 border border-rose-500/25 rounded-lg p-3 flex items-start gap-2">
                  <span className="text-rose-400 shrink-0 mt-0.5 text-sm">⚠</span>
                  <p className="text-xs text-rose-300">{submitError}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Why Validate */}
      <WhyValidate />

      {/* Onboarding copy */}
      <OnboardingCopy />

      {/* Sample reports teaser */}
      <section className="max-w-4xl mx-auto px-4 py-10 text-center">
        <h2 className="text-2xl font-bold text-zinc-100 mb-3">See it in action</h2>
        <p className="text-zinc-500 mb-6 text-sm">Browse real example reports — ready, caution, and high-risk.</p>
        <a
          href="/samples"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-200 text-sm font-medium transition-colors"
        >
          View sample reports →
        </a>
      </section>

      {/* Pricing */}
      <PricingSection />

      {/* Lead capture */}
      <section className="max-w-xl mx-auto px-4 py-12 text-center border-t border-zinc-800/40">
        <h2 className="text-xl font-semibold text-zinc-100 mb-2">Join the beta</h2>
        <p className="text-sm text-zinc-500 mb-5">Get early access to pro features and be the first to know when paid plans launch.</p>
        <LeadCapture />
      </section>

      {/* FAQ */}
      <FaqSection />

      {/* Footer */}
      <footer className="border-t border-zinc-800/50 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-violet-400 font-bold text-sm">LaunchGuard AI</span>
            <span className="text-zinc-700">·</span>
            <span className="text-zinc-600 text-xs">Validate Before You Build</span>
          </div>
          <p className="text-zinc-700 text-xs max-w-md text-center md:text-right">
            For informational purposes only. Not legal, financial, or business advice.
            Always consult qualified professionals before making decisions.
          </p>
        </div>
      </footer>
    </div>
  );
}
