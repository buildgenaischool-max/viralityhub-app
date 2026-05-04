import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { FeatureSplit } from "@/components/site/FeatureSplit";
import { ScriptTransformation } from "@/components/site/ScriptTransformation";
import { FinalCTA } from "@/components/site/FinalCTA";
import { DashboardMock } from "@/components/site/DashboardMock";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — ViralityHub" },
      {
        name: "description",
        content:
          "Performance analytics, viral detection, script breakdowns and an AI rewrite engine — every ViralityHub feature in one place.",
      },
      { property: "og:title", content: "Features — ViralityHub" },
      {
        property: "og:description",
        content: "Everything ViralityHub does to help creators spot, study and rewrite viral content.",
      },
    ],
  }),
  component: FeaturesPage,
});

function FeaturesPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] halo-bg blur-3xl" />
          <div className="mx-auto max-w-[1200px] px-5 pb-12 pt-16 text-center md:pt-24 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-4 py-1.5 text-xs font-medium text-ink-soft backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full gradient-brand" /> Features
            </span>
            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl">
              Every tool you need to ship <span className="font-serif-italic">viral</span> content
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-ink-soft md:text-lg">
              From discovery to rewrite — ViralityHub is the full content workflow built around what's actually working in your niche.
            </p>
          </div>
          <div className="mx-auto max-w-[1200px] px-5 pb-16 lg:px-8">
            <DashboardMock />
          </div>
        </section>
        <FeatureSplit />
        <ScriptTransformation />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
