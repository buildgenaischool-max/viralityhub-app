import { useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "ViralityHub cut my content research from 6 hours a week to about 20 minutes. I caught three trends my competitors in Mumbai hadn't even posted on yet.",
    name: "Meera Joshi",
    role: "Lifestyle Creator · 480K followers",
    avatar: "https://images.unsplash.com/photo-1601412436009-d964bd02edbc?auto=format&fit=crop&w=200&q=80",
  },
  {
    quote:
      "The script rewriter is the unfair advantage. It keeps the structure that made the original viral but sounds like me, not a competitor.",
    name: "Rohan Mehta",
    role: "Marketing Lead · DTC brand",
    avatar: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=200&q=80",
  },
  {
    quote:
      "I run an agency with 12 creator accounts across Bengaluru and Delhi. ViralityHub basically replaced our trend-spotting team — and it's faster than they were.",
    name: "Priya Sharma",
    role: "Agency Founder · Loop Studio",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
  },
  {
    quote:
      "Three of the last five reels I posted broke 200K. I just followed the breakdowns ViralityHub gave me. It's almost embarrassing how well it works.",
    name: "Arjun Reddy",
    role: "Fitness Creator · 920K followers",
    avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=200&q=80",
  },
];

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const visible = [
    testimonials[index % testimonials.length],
    testimonials[(index + 1) % testimonials.length],
    testimonials[(index + 2) % testimonials.length],
  ];

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 h-80 halo-bg blur-3xl opacity-70" />
      <div className="mx-auto max-w-[1200px] px-5 py-20 md:py-28 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-soft">
              Testimonials
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
              What our <span className="font-serif-italic">creators</span> say
            </h2>
            <p className="mt-3 text-ink-soft">
              Built with — and tested by — creators making a living from their content.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => setIndex((i) => (i - 1 + testimonials.length) % testimonials.length)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => setIndex((i) => (i + 1) % testimonials.length)}
              className="flex h-10 w-10 items-center justify-center rounded-full gradient-brand text-white shadow-soft transition-transform hover:scale-105"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {visible.map((t, i) => (
            <article
              key={`${t.name}-${i}`}
              className={`rounded-2xl border border-border bg-surface p-6 shadow-soft transition-transform ${
                i === 1 ? "md:-translate-y-3 md:rotate-[1deg]" : i === 0 ? "md:rotate-[-1.5deg]" : "md:rotate-[1.5deg]"
              }`}
            >
              <Quote className="h-6 w-6 text-primary/60" />
              <p className="mt-4 text-sm leading-relaxed text-foreground">"{t.quote}"</p>
              <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                <img
                  src={t.avatar}
                  alt={t.name}
                  loading="lazy"
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-ink-soft">{t.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
