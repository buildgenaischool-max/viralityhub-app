import { Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";

export function ScriptTransformation() {
  return (
    <section className="bg-surface/40">
      <div className="mx-auto max-w-[1200px] px-5 py-20 md:py-28 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-soft">
            Script transformation
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            Any viral reel, rewritten as <span className="font-serif-italic">your</span> next post
          </h2>
          <p className="mt-3 text-ink-soft">
            ViralityHub keeps the structure that made the original work, then rewrites the language for your niche, brand and audience.
          </p>
        </div>

        <div className="relative mt-12 grid gap-5 lg:grid-cols-[1fr_auto_1fr]">
          {/* Original */}
          <article className="rounded-2xl border border-border bg-surface p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
                Original viral script
              </span>
              <span className="text-xs text-ink-soft">@aanya.creates · 1.2M views</span>
            </div>
            <div className="mt-5 space-y-4 text-sm leading-relaxed">
              <p>
                <span className="rounded bg-primary/15 px-1 font-semibold text-foreground">
                  "Most creators are wasting their first 3 seconds."
                </span>
              </p>
              <p className="text-ink-soft">
                I tested 40 hooks last month and the data is wild — the ones that worked all had ONE thing in common.
                It's not what you think. Most people open with a question. The viral hooks open with a contradiction.
              </p>
              <p className="text-ink-soft">
                Try it on your next reel and tag me — I'll repost the best one.
              </p>
            </div>
          </article>

          {/* Arrow */}
          <div className="hidden items-center justify-center lg:flex">
            <div className="flex h-12 w-12 items-center justify-center rounded-full gradient-brand text-white shadow-glow animate-pulse-glow">
              <ArrowRight className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center justify-center lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-full gradient-brand text-white shadow-glow">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>

          {/* Rewritten */}
          <article className="relative rounded-2xl border-2 border-transparent bg-surface p-6 shadow-lift [background:linear-gradient(white,white)_padding-box,var(--gradient-brand)_border-box]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full gradient-brand px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                <Sparkles className="h-3 w-3" /> Your rewritten script
              </span>
              <span className="text-xs text-ink-soft">Adapted for @yourhandle</span>
            </div>
            <div className="mt-5 space-y-4 text-sm leading-relaxed">
              <p>
                <span className="rounded bg-emerald-100 px-1 font-semibold text-emerald-800">
                  "Your skincare routine is sabotaging you — and it's not the order."
                </span>
              </p>
              <p className="text-ink-soft">
                I broke down 40 routines from dermatologists this week. The estheticians who get the best results
                aren't doing more — they're doing one weird thing in the first 30 seconds of their morning.
              </p>
              <p className="text-ink-soft">
                Save this and try it tomorrow. Tag me with your before/after — I'll feature my favorite.
              </p>

              <ul className="mt-4 grid gap-2 border-t border-border pt-4 text-xs">
                {[
                  "Hook adapted to your niche (skincare)",
                  "Stronger contradiction in opening line",
                  "Clearer save-and-share CTA",
                ].map((i) => (
                  <li key={i} className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {i}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
