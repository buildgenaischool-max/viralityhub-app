import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Pricing } from "@/components/site/Pricing";
import { PricingComparisonTable } from "@/components/site/PricingComparisonTable";
import { CreditsExplainer } from "@/components/site/CreditsExplainer";
import { BillingFAQ } from "@/components/site/BillingFAQ";
import { FinalCTA } from "@/components/site/FinalCTA";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — ViralityHub" },
      {
        name: "description",
        content:
          "Free, Creator and Pro+ plans. Save 20% on yearly billing. Compare features, see credit packs, and pick the right ViralityHub plan for your content workflow.",
      },
      { property: "og:title", content: "Pricing — ViralityHub" },
      {
        property: "og:description",
        content: "Free forever, Creator at $19/mo, Pro+ at $39/mo. 20% off when billed yearly.",
      },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] halo-bg blur-3xl" />
          <div className="mx-auto max-w-[1200px] px-5 pb-4 pt-16 text-center md:pt-24 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-4 py-1.5 text-xs font-medium text-ink-soft backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full gradient-brand" /> Pricing
            </span>
            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl">
              Pricing built for <span className="font-serif-italic">creators</span>, not enterprises
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-ink-soft md:text-lg">
              Start free. Upgrade when ViralityHub starts paying for itself in views. Save 20% when you go yearly.
            </p>
          </div>
        </section>
        <Pricing />
        <PricingComparisonTable />
        <CreditsExplainer />
        <BillingFAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
