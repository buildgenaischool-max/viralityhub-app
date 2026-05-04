import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { DashboardMock } from "@/components/site/DashboardMock";
import { SocialProof } from "@/components/site/SocialProof";
import { HowItWorks } from "@/components/site/HowItWorks";
import { FeatureSplit } from "@/components/site/FeatureSplit";
import { ScriptTransformation } from "@/components/site/ScriptTransformation";
import { Testimonials } from "@/components/site/Testimonials";
import { Pricing } from "@/components/site/Pricing";
import { FAQ } from "@/components/site/FAQ";
import { FinalCTA } from "@/components/site/FinalCTA";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ViralityHub — Find viral reels and turn them into scripts" },
      {
        name: "description",
        content:
          "ViralityHub helps creators track competitors, discover viral reels, and rewrite high-performing content into scripts in seconds.",
      },
      { property: "og:title", content: "ViralityHub — Find viral reels and turn them into scripts" },
      {
        property: "og:description",
        content: "Track competitors, discover what's working, and rewrite high-performing content in seconds.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <div className="mx-auto -mt-6 max-w-[1200px] px-5 pb-20 lg:px-8">
          <DashboardMock />
        </div>
        <SocialProof />
        <HowItWorks />
        <FeatureSplit />
        <ScriptTransformation />
        <Testimonials />
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
