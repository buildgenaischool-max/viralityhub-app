import { Play } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] halo-bg blur-3xl" />

      <div className="mx-auto max-w-[1200px] px-5 pb-10 pt-16 text-center md:pt-24 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-4 py-1.5 text-xs font-medium text-ink-soft backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full gradient-brand" />
          Discover Viral Content
        </span>

        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl md:text-6xl">
          Find <span className="font-serif-italic">viral</span> reels in your niche and turn them into{" "}
          <span className="font-serif-italic">scripts</span> you can use
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-base text-ink-soft md:text-lg">
          Track competitors, discover what's working, and rewrite high-performing content in seconds — no editing chair required.
        </p>

        {/* Email + CTA pill */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="mx-auto mt-8 flex w-full max-w-lg items-center gap-1 rounded-full bg-foreground p-1.5 shadow-lift"
        >
          <input
            type="email"
            required
            placeholder="Enter your email"
            aria-label="Email address"
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-white/50 focus:outline-none sm:px-5"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full gradient-brand px-3.5 py-2.5 text-xs font-semibold text-white shadow-soft transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:px-5 sm:text-sm"
          >
            Start Free Trial
          </button>
        </form>

        <button className="mx-auto mt-4 inline-flex items-center gap-2 text-sm font-medium text-ink-soft transition-colors hover:text-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-surface">
            <Play className="h-3 w-3 text-foreground" fill="currentColor" />
          </span>
          Watch 90-second demo
        </button>

        <p className="mt-3 text-xs text-ink-soft">Free 14-day trial · No credit card required</p>
      </div>

      <div className="mx-auto max-w-[1200px] px-5 pb-20 lg:px-8">
        {/* dashboard mock imported by parent via composition not needed; render directly */}
      </div>
    </section>
  );
}
