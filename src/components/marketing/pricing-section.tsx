const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    badge: null,
    description: "For early-stage founders exploring validation.",
    features: [
      "3 validations per day",
      "Standard depth scan",
      "8 validation agents",
      "Domain availability",
      "Social handle check",
      "PDF & Markdown export",
    ],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "per month",
    badge: "Most popular",
    description: "For founders who iterate fast and validate often.",
    features: [
      "Unlimited validations",
      "Deep Due Diligence scan",
      "All 11 validation agents",
      "Trademark preliminary screening",
      "Patent landscape scan",
      "Priority data freshness",
      "PDF & Markdown export",
      "Report history (30 days)",
    ],
    cta: "Start Pro",
    highlight: true,
  },
  {
    name: "Pay-per-report",
    price: "$9",
    period: "per deep report",
    badge: null,
    description: "For one-off deep due diligence before a big decision.",
    features: [
      "1 deep validation report",
      "All 11 validation agents",
      "Trademark + patent screening",
      "No subscription required",
      "Shareable report link",
    ],
    cta: "Buy one report",
    highlight: false,
  },
  {
    name: "Agency",
    price: "$149",
    period: "per month",
    badge: null,
    description: "For teams running validation for multiple clients.",
    features: [
      "Unlimited validations",
      "Client-labeled reports",
      "White-label export (PDF)",
      "All Pro features",
      "5 team seats",
      "Priority support",
    ],
    cta: "Contact us",
    highlight: false,
  },
];

export default function PricingSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-16" id="pricing">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-zinc-100 mb-3">Simple, transparent pricing</h2>
        <p className="text-zinc-500 max-w-xl mx-auto">
          All plans are mock-only for now. Pricing shown is indicative for the upcoming launch.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`relative rounded-2xl p-5 flex flex-col border transition-colors ${
              plan.highlight
                ? "bg-violet-950/40 border-violet-500/40"
                : "bg-zinc-900/60 border-zinc-800/60"
            }`}
          >
            {plan.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-violet-600 text-white">
                  {plan.badge}
                </span>
              </div>
            )}
            <div className="mb-4">
              <h3 className="text-sm font-bold text-zinc-200 mb-1">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-2xl font-bold text-zinc-100">{plan.price}</span>
                <span className="text-xs text-zinc-500">{plan.period}</span>
              </div>
              <p className="text-xs text-zinc-500 leading-relaxed">{plan.description}</p>
            </div>
            <ul className="space-y-2 mb-6 flex-1">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-xs text-zinc-400">
                  <span className="text-emerald-500 shrink-0 mt-0.5">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <button
              disabled
              className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                plan.highlight
                  ? "bg-violet-600 text-white"
                  : "bg-zinc-800 text-zinc-300"
              }`}
            >
              {plan.cta} <span className="text-xs font-normal opacity-60">(coming soon)</span>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
