import { Sparkles, Wand2, FileText, Package } from "lucide-react";

const usages = [
  {
    icon: Sparkles,
    title: "What's a credit?",
    body: "A credit is a single AI action — like generating a script, breaking down a hook, or rewriting a CTA. Paid plans include credits every month.",
  },
  {
    icon: Wand2,
    title: "What uses credits?",
    body: "AI script rewrites, hook variations, CTA suggestions and viral-pattern explanations. Browsing analytics and viewing transcripts is free.",
  },
  {
    icon: FileText,
    title: "When do I need add-ons?",
    body: "Most creators stay comfortably inside their monthly allocation. If you regularly hit the cap, top up with an add-on pack — no plan upgrade required.",
  },
];

const packs = [
  { name: "Small", credits: "100 credits", price: "$9", note: "Best for occasional bursts" },
  { name: "Medium", credits: "300 credits", price: "$24", note: "Best value — 11% off" },
  { name: "Large", credits: "1,000 credits", price: "$69", note: "For agencies & power users" },
];

export function CreditsExplainer() {
  return (
    <section className="bg-surface/40">
      <div className="mx-auto max-w-[1200px] px-5 py-20 md:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-soft">
            Credits & add-ons
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            Simple credits, no <span className="font-serif-italic">surprises</span>
          </h2>
          <p className="mt-3 text-ink-soft">
            AI actions run on credits. Paid plans include enough for most weeks of work — and you can always top up if you need more.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {usages.map((u) => (
            <article
              key={u.title}
              className="rounded-2xl border border-border bg-surface p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-foreground">
                <u.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{u.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{u.body}</p>
            </article>
          ))}
        </div>

        {/* Add-on packs */}
        <div className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold tracking-tight md:text-2xl">Optional credit packs</h3>
              <p className="mt-1 text-sm text-ink-soft">
                Buy more credits any time — they never expire while your plan is active.
              </p>
            </div>
            <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
              Coming soon
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {packs.map((p) => (
              <article
                key={p.name}
                className="relative flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-soft"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl gradient-brand text-white">
                    <Package className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{p.name} pack</p>
                    <p className="text-xs text-ink-soft">{p.credits}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold tracking-tight">{p.price}</p>
                  <p className="text-[11px] text-ink-soft">{p.note}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
