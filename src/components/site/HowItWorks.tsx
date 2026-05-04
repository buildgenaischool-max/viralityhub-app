import { UserPlus, Radar, Brain, Wand2 } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    title: "Add competitors",
    desc: "Drop in handles you want to learn from. ViralityHub starts watching their reels in minutes.",
  },
  {
    icon: Radar,
    title: "Find viral reels",
    desc: "We auto-surface breakout content the moment it starts spiking — across Reels, TikTok and Shorts.",
  },
  {
    icon: Brain,
    title: "Analyze why it worked",
    desc: "Hook, pacing, structure, and CTA — broken down so you can spot the pattern.",
  },
  {
    icon: Wand2,
    title: "Rewrite scripts instantly",
    desc: "Generate scripts adapted to your niche, voice and audience in seconds.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-surface/40">
      <div className="mx-auto max-w-[1200px] px-5 py-20 md:py-28 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-soft">
            How it works
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            From scroll-stop to <span className="font-serif-italic">script</span> in four moves
          </h2>
          <p className="mt-3 text-ink-soft">
            A workflow built around how creators actually plan content — not how analytics tools think they do.
          </p>
        </div>

        <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="group relative rounded-2xl border border-border bg-surface p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="absolute -top-3 left-6 rounded-full gradient-brand px-3 py-0.5 text-xs font-semibold text-white shadow-soft">
                Step {i + 1}
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-foreground">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
