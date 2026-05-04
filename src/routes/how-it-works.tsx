import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { HowItWorks } from "@/components/site/HowItWorks";
import { ScriptTransformation } from "@/components/site/ScriptTransformation";
import { Testimonials } from "@/components/site/Testimonials";
import { FinalCTA } from "@/components/site/FinalCTA";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How it Works — ViralityHub" },
      {
        name: "description",
        content:
          "Add competitors, find viral reels, analyze why they worked, and rewrite scripts instantly. Here's how ViralityHub turns trends into your next post.",
      },
      { property: "og:title", content: "How it Works — ViralityHub" },
      {
        property: "og:description",
        content: "The four-step ViralityHub workflow for spotting viral reels and turning them into your next script.",
      },
    ],
  }),
  component: HowItWorksPage,
});

function HowItWorksPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] halo-bg blur-3xl" />
          <div className="mx-auto max-w-[1200px] px-5 pb-8 pt-16 text-center md:pt-24 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-4 py-1.5 text-xs font-medium text-ink-soft backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full gradient-brand" /> How it works
            </span>
            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl">
              From a competitor's hit to <span className="font-serif-italic">your</span> next reel
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-ink-soft md:text-lg">
              A simple four-step workflow built around how creators actually plan content.
            </p>
          </div>
        </section>
        <HowItWorks />
        <ScriptTransformation />
        <Testimonials />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
