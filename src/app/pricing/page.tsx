import PricingSection from "@/components/marketing/pricing-section";
import FaqSection from "@/components/marketing/faq-section";
import LeadCapture from "@/components/marketing/lead-capture";

export const metadata = { title: "Pricing — LaunchGuard" };

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-6xl mx-auto px-4 pt-16 pb-4 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium mb-6">
          Early access — all plans coming soon
        </div>
        <h1 className="text-4xl font-bold text-zinc-100 mb-3">Pricing</h1>
        <p className="text-zinc-500 max-w-lg mx-auto">
          LaunchGuard is currently in beta. Join the list to get early access and a launch discount.
        </p>
      </div>
      <PricingSection />
      <div className="max-w-xl mx-auto px-4 py-8 text-center border-t border-zinc-800/40">
        <h2 className="text-lg font-semibold text-zinc-100 mb-2">Get notified at launch</h2>
        <p className="text-sm text-zinc-500 mb-5">Drop your email to get early access pricing when we launch paid plans.</p>
        <LeadCapture />
      </div>
      <FaqSection />
    </main>
  );
}
