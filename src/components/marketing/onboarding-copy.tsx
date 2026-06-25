const FOR_WHO = [
  { icon: "🚀", label: "Indie founders", detail: "Launching a SaaS, app, or side project" },
  { icon: "🛒", label: "E-commerce sellers", detail: "Amazon FBA, Shopify, or D2C brands" },
  { icon: "👔", label: "Product teams", detail: "Naming a new feature, product line, or service" },
  { icon: "💼", label: "Investors & advisors", detail: "Quick pre-investment brand due diligence" },
  { icon: "🏢", label: "Agencies", detail: "Running brand validation for multiple clients" },
  { icon: "🌱", label: "Early-stage startups", detail: "Pre-seed and pre-launch validation" },
];

const WHAT_IT_CHECKS = [
  { label: "Brand clarity", detail: "Distinctiveness, memorability, spelling, pronunciation" },
  { label: "Trademark conflicts", detail: "Preliminary USPTO / EUIPO public search (not a clearance search)" },
  { label: "Domain availability", detail: ".com, .io, .ai, .co across 10+ TLDs" },
  { label: "SEO landscape", detail: "Keyword difficulty, search volume, competitive density" },
  { label: "Patent landscape", detail: "Preliminary prior art screening (not an FTO opinion)" },
  { label: "Competitor density", detail: "Direct and indirect competitor mapping" },
  { label: "GitHub presence", detail: "Open-source namespace and project conflicts" },
  { label: "Product Hunt history", detail: "Prior launches and category traction" },
  { label: "Social handles", detail: "@handle availability across Twitter/X, Instagram, LinkedIn" },
  { label: "Language risk", detail: "Negative meanings in major global languages" },
];

const DOES_NOT_REPLACE = [
  "A formal trademark clearance search by a licensed attorney",
  "A freedom-to-operate (FTO) patent analysis",
  "Legal counsel on IP strategy or filing decisions",
  "Professional market research or customer discovery",
  "Financial or investment advice",
];

export default function OnboardingCopy() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-16 border-t border-zinc-800/40">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Who it's for */}
        <div>
          <h2 className="text-lg font-bold text-zinc-100 mb-5">Who it&apos;s for</h2>
          <div className="space-y-3">
            {FOR_WHO.map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <span className="text-lg shrink-0 mt-0.5">{item.icon}</span>
                <div>
                  <div className="text-sm font-medium text-zinc-300">{item.label}</div>
                  <div className="text-xs text-zinc-600">{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What it checks */}
        <div>
          <h2 className="text-lg font-bold text-zinc-100 mb-5">What it checks</h2>
          <div className="space-y-2.5">
            {WHAT_IT_CHECKS.map((item) => (
              <div key={item.label} className="flex items-start gap-2">
                <span className="text-emerald-500 shrink-0 mt-0.5 text-xs">✓</span>
                <div>
                  <span className="text-sm text-zinc-300">{item.label}</span>
                  <span className="text-xs text-zinc-600 ml-2">{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What it does NOT replace */}
        <div>
          <h2 className="text-lg font-bold text-zinc-100 mb-5">What it does NOT replace</h2>
          <div className="bg-amber-500/5 border border-amber-500/15 rounded-xl p-4 mb-4">
            <p className="text-xs text-amber-300/80 leading-relaxed">
              LaunchGuard is a preliminary screening and research tool, not a substitute for professional legal or business advice.
            </p>
          </div>
          <div className="space-y-2.5">
            {DOES_NOT_REPLACE.map((item) => (
              <div key={item} className="flex items-start gap-2">
                <span className="text-zinc-600 shrink-0 mt-0.5 text-xs">✕</span>
                <span className="text-xs text-zinc-500 leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
