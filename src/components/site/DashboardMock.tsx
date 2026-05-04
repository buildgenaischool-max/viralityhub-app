import { Sparkles, BarChart3, Bell, Hash, Search, Wand2, Users, TrendingUp, Heart, MessageCircle, Play } from "lucide-react";

export function DashboardMock() {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      {/* halo */}
      <div className="pointer-events-none absolute inset-x-0 -top-24 -bottom-12 -z-10 halo-bg blur-2xl" />

      <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-lift">
        <div className="grid grid-cols-12">
          {/* Sidebar */}
          <aside className="col-span-12 border-b border-border p-4 sm:col-span-3 sm:border-b-0 sm:border-r">
            <div className="flex items-center gap-2 px-2 py-1">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand">
                <Sparkles className="h-3.5 w-3.5 text-white" />
              </span>
              <span className="text-sm font-bold">ViralityHub</span>
            </div>

            <p className="mt-5 px-2 text-[10px] font-semibold uppercase tracking-wider text-ink-soft">
              Main Menu
            </p>
            <ul className="mt-2 space-y-1">
              {[
                { icon: BarChart3, label: "Dashboard" },
                { icon: Users, label: "Competitors" },
                { icon: TrendingUp, label: "Viral Feed", active: true },
                { icon: Hash, label: "Scripts" },
                { icon: Wand2, label: "AI Studio" },
              ].map((item) => (
                <li key={item.label}>
                  <div
                    className={`flex items-center gap-2 rounded-lg px-2 py-2 text-xs ${
                      item.active
                        ? "bg-gradient-to-r from-primary/10 to-accent/10 font-semibold text-foreground"
                        : "text-ink-soft"
                    }`}
                  >
                    <item.icon className="h-3.5 w-3.5" />
                    {item.label}
                  </div>
                </li>
              ))}
            </ul>
          </aside>

          {/* Main */}
          <div className="col-span-12 p-5 sm:col-span-9">
            {/* Top bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-1 items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1.5 text-xs text-ink-soft">
                <Search className="h-3.5 w-3.5" />
                Search creators, hashtags, sounds…
                <span className="ml-auto rounded border border-border bg-surface px-1.5 py-0.5 text-[10px]">⌘F</span>
              </div>
              <div className="flex items-center gap-2">
                <button className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium">
                  Export CSV
                </button>
                <button className="rounded-full gradient-brand px-3 py-1.5 text-xs font-semibold text-white">
                  Generate Script
                </button>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-base font-bold tracking-tight">Viral Reel Analytics</h3>
              <p className="text-xs text-ink-soft">
                What's breaking out across your competitors this week.
              </p>
            </div>

            {/* Metric tiles */}
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: "Total Reach", value: "4.82M", delta: "+18%" },
                { label: "Viral Hits", value: "127", delta: "+12%" },
                { label: "Avg. Engagement", value: "8.4%", delta: "+2.1%" },
                { label: "Scripts Made", value: "39", delta: "+9" },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-border bg-surface p-3">
                  <p className="text-[10px] uppercase tracking-wide text-ink-soft">{m.label}</p>
                  <div className="mt-1 flex items-end justify-between">
                    <p className="text-lg font-bold tracking-tight">{m.value}</p>
                    <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600">
                      {m.delta}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Chart + viral reel */}
            <div className="mt-4 grid gap-3 lg:grid-cols-5">
              <div className="rounded-xl border border-border bg-surface p-4 lg:col-span-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold">Engagement Trend</p>
                  <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-ink-soft">
                    Last 30 days
                  </span>
                </div>
                <ChartMock />
              </div>

              <div className="rounded-xl border border-border bg-surface p-3 lg:col-span-2">
                <p className="text-xs font-semibold">Top Viral Reel</p>
                <div className="mt-2 flex gap-3">
                  <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-primary/30 to-accent/30">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play className="h-5 w-5 text-white drop-shadow" fill="currentColor" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold">"3 hooks that 10x'd my reels"</p>
                    <p className="text-[11px] text-ink-soft">@aanya.creates · 2d ago</p>
                    <div className="mt-2 flex items-center gap-3 text-[11px] text-ink-soft">
                      <span className="flex items-center gap-1"><Play className="h-3 w-3" />1.2M</span>
                      <span className="flex items-center gap-1"><Heart className="h-3 w-3" />84K</span>
                      <span className="flex items-center gap-1"><MessageCircle className="h-3 w-3" />2.1K</span>
                    </div>
                    <button className="mt-2 w-full rounded-full gradient-brand px-2 py-1 text-[11px] font-semibold text-white">
                      Rewrite as script
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating notifications */}
      <div className="absolute -left-4 top-32 hidden w-56 rotate-[-4deg] rounded-2xl border border-border bg-surface p-3 shadow-soft md:block">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Bell className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-xs font-semibold">New viral alert</p>
            <p className="text-[10px] text-ink-soft">@jordan.fit just hit 2.4M views</p>
          </div>
        </div>
      </div>

      <div className="absolute -right-4 bottom-16 hidden w-60 rotate-[3deg] rounded-2xl border border-border bg-surface p-3 shadow-soft lg:block">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-soft">Script Ready</p>
        <p className="mt-1 text-xs font-medium">"Stop scrolling — this changed how I plan content…"</p>
        <div className="mt-2 flex items-center gap-1">
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">+ Hook</span>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">+ CTA</span>
        </div>
      </div>
    </div>
  );
}

function ChartMock() {
  const points = [12, 18, 14, 22, 28, 24, 32, 38, 30, 42, 48, 56];
  const max = 60;
  const w = 320;
  const h = 110;
  const step = w / (points.length - 1);
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${i * step} ${h - (p / max) * h}`)
    .join(" ");
  const area = `${path} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-28 w-full">
      <defs>
        <linearGradient id="line-grad" x1="0" x2="1">
          <stop offset="0%" stopColor="oklch(0.69 0.21 5)" />
          <stop offset="100%" stopColor="oklch(0.76 0.16 45)" />
        </linearGradient>
        <linearGradient id="area-grad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.76 0.16 45 / 0.35)" />
          <stop offset="100%" stopColor="oklch(0.76 0.16 45 / 0)" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#area-grad)" />
      <path d={path} stroke="url(#line-grad)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={i} cx={i * step} cy={h - (p / max) * h} r="2" fill="oklch(0.69 0.21 5)" />
      ))}
    </svg>
  );
}
