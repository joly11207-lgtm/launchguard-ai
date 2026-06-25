const REASONS = [
  {
    icon: "⏱",
    title: "Save weeks of manual research",
    body:
      "Manually checking trademarks, domains, competitors, and SEO data across a dozen sources takes days. LaunchGuard runs 11 validation checks in under 2 minutes.",
  },
  {
    icon: "⚖",
    title: "Catch legal risks early",
    body:
      "Discovering a trademark conflict after you've built a product, launched a website, and printed 10,000 business cards is expensive. Catch it on day one instead.",
  },
  {
    icon: "🎯",
    title: "Validate before you invest",
    body:
      "Angel investors, VCs, and accelerators all do due diligence. Get ahead of their questions — and eliminate the ones that would kill your deal — before you pitch.",
  },
  {
    icon: "🌐",
    title: "Global brand safety",
    body:
      "A name that's clean in the US might be a profanity in German or a trademark conflict in the EU. LaunchGuard checks across markets and languages.",
  },
  {
    icon: "📊",
    title: "Move with data, not gut",
    body:
      "Founders who validate systematically make better early decisions. Replace \"I think this name is fine\" with \"LaunchGuard cleared it across 11 dimensions.\"",
  },
  {
    icon: "🔄",
    title: "Iterate faster",
    body:
      "Run validation on your top 3 name candidates in 6 minutes. Pick the winner with confidence. Stop obsessing and start building.",
  },
];

export default function WhyValidate() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-zinc-100 mb-3">Why validate before you build?</h2>
        <p className="text-zinc-500 max-w-xl mx-auto">
          The best time to catch a brand, legal, or market problem is before you commit. The worst time is after launch.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {REASONS.map((r) => (
          <div
            key={r.title}
            className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-5 hover:border-zinc-700/60 transition-colors"
          >
            <div className="text-2xl mb-3">{r.icon}</div>
            <h3 className="text-sm font-semibold text-zinc-200 mb-2">{r.title}</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">{r.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
