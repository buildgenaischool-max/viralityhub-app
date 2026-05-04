import { BarChart3, Flame, FileText, Sparkles, Eye, Heart } from "lucide-react";

const features = [
  {
    icon: BarChart3,
    title: "Performance Analytics",
    desc: "Track reach, impressions, watch-time and engagement across every competitor — no spreadsheets.",
  },
  {
    icon: Flame,
    title: "Viral Detection",
    desc: "Get alerts the second a reel starts breaking out. Catch trends while they're still climbing.",
  },
  {
    icon: FileText,
    title: "Script Breakdown",
    desc: "Hook, body and CTA dissected so you understand exactly why a reel is converting.",
  },
  {
    icon: Sparkles,
    title: "AI Rewrite Engine",
    desc: "Adapt any viral script to your niche, voice and audience — without losing the structure that worked.",
  },
];

export function FeatureSplit() {
  return (
    <section>
      <div className="mx-auto max-w-[1200px] px-5 py-20 md:py-28 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Left: Creator portrait card */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="pointer-events-none absolute inset-0 -z-10 halo-bg blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-border bg-surface shadow-lift">
              <img
                src="https://images.unsplash.com/photo-1623091410901-00e2d268901f?auto=format&fit=crop&w=800&q=80"
                alt="Indian creator filming a viral reel"
                loading="lazy"
                className="h-[480px] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5">
                <p className="text-base font-semibold text-white">Aanya Kapoor</p>
                <p className="text-xs text-white/70">Lifestyle creator · 1.2M followers</p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-white backdrop-blur">
                    Content
                  </span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-white backdrop-blur">
                    Campaigns
                  </span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-white backdrop-blur">
                    Analytics
                  </span>
                </div>
              </div>
            </div>

            {/* floating chips */}
            <div className="absolute -left-6 top-10 hidden rotate-[-6deg] rounded-2xl border border-border bg-surface p-3 shadow-soft sm:block">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Eye className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-ink-soft">Views</p>
                  <p className="text-sm font-semibold">2.4M</p>
                </div>
              </div>
            </div>
            <div className="absolute -right-4 bottom-24 hidden rotate-[5deg] rounded-2xl border border-border bg-surface p-3 shadow-soft sm:block">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-accent">
                  <Heart className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-ink-soft">Engagement</p>
                  <p className="text-sm font-semibold">+184%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: features */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-soft">
              Built for creators
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
              Smart platform for <span className="font-serif-italic">viral</span> growth
            </h2>
            <p className="mt-3 text-ink-soft">
              Everything you need to spot what's working in your niche, understand why, and ship your version of it — fast.
            </p>

            <ul className="mt-8 space-y-5">
              {features.map((f) => (
                <li key={f.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-foreground">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-base font-semibold">{f.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{f.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
