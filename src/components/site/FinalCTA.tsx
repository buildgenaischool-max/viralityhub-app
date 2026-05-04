import { ArrowRight } from "lucide-react";

export function FinalCTA() {
  return (
    <section className="px-5 pb-20 lg:px-8">
      <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-3xl gradient-brand px-6 py-16 text-center shadow-glow md:py-20">
        {/* subtle decorative blobs */}
        <div className="pointer-events-none absolute -left-10 -top-10 h-48 w-48 rounded-full bg-white/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -right-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

        <h2 className="mx-auto max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white md:text-5xl">
          Start finding <span className="font-serif-italic">viral</span> content today
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-white/85">
          Join 500+ creators using ViralityHub to spot trends earlier, study what's working, and ship better reels every week.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-foreground shadow-soft transition-transform hover:scale-[1.03]">
            Analyze Competitors Free
            <ArrowRight className="h-4 w-4" />
          </button>
          <button className="rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20">
            Book a Demo
          </button>
        </div>

        <p className="mt-4 text-xs text-white/70">No credit card required · 14-day free trial</p>
      </div>
    </section>
  );
}
