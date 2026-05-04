import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Crown,
  Film,
  Gem,
  Sparkles,
  Users,
  Wand2,
} from "lucide-react";
import { PlanGrid } from "@/components/app/PlanGrid";
import { PricingComparisonTable } from "@/components/site/PricingComparisonTable";
import { CreditsExplainer } from "@/components/site/CreditsExplainer";
import { BillingFAQ } from "@/components/site/BillingFAQ";
import { usePlan } from "@/data/plan";

export const Route = createFileRoute("/_app/upgrade")({
  head: () => ({
    meta: [
      { title: "Upgrade your plan — ViralityHub" },
      {
        name: "description",
        content:
          "Compare ViralityHub plans, toggle monthly or yearly billing, and upgrade to unlock more creators, reels, and credits.",
      },
      { property: "og:title", content: "Upgrade your plan — ViralityHub" },
    ],
  }),
  component: UpgradePage,
});

const UNLOCKS = [
  {
    icon: Users,
    label: "More creators",
    delta: "Up to 25",
    sub: "vs 1 on Free",
    accent: "text-brand-pink",
    bg: "bg-brand-pink/10",
  },
  {
    icon: Film,
    label: "More reels",
    delta: "Up to 100 / creator",
    sub: "vs last 10 on Free",
    accent: "text-brand-purple",
    bg: "bg-brand-purple/10",
  },
  {
    icon: Wand2,
    label: "More credits",
    delta: "Higher allocation",
    sub: "+ priority queue",
    accent: "text-brand-orange",
    bg: "bg-brand-orange/10",
  },
];

function UpgradePage() {
  const router = useRouter();
  const PLAN = usePlan();

  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
    } else {
      router.navigate({ to: "/today" });
    }
  };

  return (
    <div className="relative pb-24 md:pb-0">
      {/* Compact in-app header — no marketing halo, sits inside app shell */}
      <div className="border-b border-border/60 bg-surface/50 backdrop-blur">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-5 lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={goBack}
                aria-label="Go back"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/70 bg-background text-ink-soft transition-colors hover:bg-muted hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border/60 bg-surface/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                  <Crown className="h-3 w-3 text-brand-pink" />
                  Upgrade your plan
                </div>
                <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                  Pick the plan that fits how you{" "}
                  <span className="font-serif-italic gradient-text">create</span>.
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-surface px-4 py-2.5 shadow-soft md:self-end">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-pink/10">
                <Gem className="h-4 w-4 text-brand-pink" />
              </span>
              <div className="text-xs">
                <p className="font-semibold text-foreground">
                  You're on {PLAN.name}
                </p>
                <p className="text-ink-soft">
                  {PLAN.remaining}/{PLAN.included} credits · resets {PLAN.resetDate}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Plan tiers from DB */}
      <PlanGrid />

      {/* What you'll unlock */}
      <section className="bg-background">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-12 lg:px-8">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-surface px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink-soft">
              <Sparkles className="h-3 w-3 text-brand-purple" />
              What you'll unlock
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">
              Real lifts vs your current{" "}
              <span className="font-serif-italic gradient-text">Free plan</span>
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {UNLOCKS.map((u) => {
              const Icon = u.icon;
              return (
                <div
                  key={u.label}
                  className="rounded-2xl border border-border/70 bg-surface p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${u.bg}`}
                  >
                    <Icon className={`h-5 w-5 ${u.accent}`} />
                  </span>
                  <p className="mt-4 text-xs font-bold uppercase tracking-wide text-ink-soft">
                    {u.label}
                  </p>
                  <p className="mt-1 text-xl font-bold tracking-tight text-foreground">
                    {u.delta}
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">{u.sub}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature comparison + credits + FAQ — all reused */}
      <PricingComparisonTable />
      <CreditsExplainer />
      <BillingFAQ />

      {/* Sticky bottom bar (mobile only) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 px-4 py-3 backdrop-blur md:hidden">
        <Link
          to="/checkout"
          search={{ plan: "creator", billing: "yearly" }}
          preload="intent"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-soft"
        >
          Continue with Creator · $15/mo
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
