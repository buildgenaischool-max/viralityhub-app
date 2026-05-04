import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { WorkflowDiagram } from "@/components/workflow/WorkflowDiagram";

export const Route = createFileRoute("/workflow")({
  head: () => ({
    meta: [
      { title: "Workflow — ViralityHub" },
      {
        name: "description",
        content:
          "See how a viral reel becomes your next post — the full ViralityHub workflow from sign-up to published script, animated step by step.",
      },
      { property: "og:title", content: "Workflow — ViralityHub" },
      {
        property: "og:description",
        content:
          "An animated walkthrough of the ViralityHub workflow: from signup to daily research to publish.",
      },
    ],
  }),
  component: WorkflowPage,
});

function WorkflowPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] halo-bg blur-3xl" />
          <div className="mx-auto max-w-[1200px] px-5 pb-10 pt-16 text-center md:pt-24 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-4 py-1.5 text-xs font-medium text-ink-soft backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full gradient-brand" />{" "}
              Workflow
            </span>
            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl">
              How a viral reel becomes{" "}
              <span className="font-serif-italic">your</span> next post
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-ink-soft md:text-lg">
              Seven steps. Watch each one light up — from your first signup all
              the way to a published Reel.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 pb-24 lg:px-8">
          <WorkflowDiagram />
        </section>

        <section className="mx-auto max-w-[1200px] px-5 pb-24 lg:px-8">
          <div className="rounded-3xl border border-border bg-surface p-10 text-center shadow-soft">
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
              Ready to run your first research?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-ink-soft md:text-base">
              Tomorrow's brief is one click away.
            </p>
            <Link
              to="/today"
              preload="intent"
              className="mt-6 inline-flex items-center gap-2 rounded-full gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-[1.03]"
            >
              Open Today's dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
