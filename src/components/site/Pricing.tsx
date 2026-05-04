import { useState } from "react";
import { Check } from "lucide-react";
import { Link } from "@tanstack/react-router";

type CheckoutPlanId = "starter" | "creator" | "studio";

type Tier = {
  name: string;
  tagline: string;
  monthly: number;
  yearlyMonthly: number | null; // effective monthly when billed yearly
  yearlyTotal: number | null; // billed annually
  features: string[];
  cta: string;
  highlight: boolean;
  ctaStyle: "outline" | "gradient" | "dark";
  checkoutPlan: CheckoutPlanId | null; // null = free, goes to signup
};

const tiers: Tier[] = [
  {
    name: "Free",
    tagline: "Try ViralityHub and validate the value for yourself.",
    monthly: 0,
    yearlyMonthly: null,
    yearlyTotal: null,
    features: [
      "1 competitor account",
      "Analyze last 10 reels",
      "Views, likes, comments, engagement %",
      "Outlier score",
      "Basic sort & filters",
      "Transcript access",
      "2–3 AI actions per day",
    ],
    cta: "Get Started Free",
    highlight: false,
    ctaStyle: "outline",
    checkoutPlan: null,
  },
  {
    name: "Creator",
    tagline: "For active creators posting consistently.",
    monthly: 19,
    yearlyMonthly: 15,
    yearlyTotal: 180,
    features: [
      "Up to 10 competitor accounts",
      "Up to 50 reels per account",
      "Full analytics + outlier score",
      "Basic posting insights",
      "Basic + advanced range filters",
      "Credits included for AI actions",
    ],
    cta: "Start with Creator",
    highlight: true,
    ctaStyle: "gradient",
    checkoutPlan: "creator",
  },
  {
    name: "Pro+",
    tagline: "For serious creators, power users, and agencies.",
    monthly: 39,
    yearlyMonthly: 31,
    yearlyTotal: 372,
    features: [
      "Up to 25 competitor accounts",
      "Up to 100 reels per account",
      "Everything in Creator",
      "Faster, prioritized processing",
      "Higher credit allocation",
      "Priority email support",
    ],
    cta: "Go Pro+",
    highlight: false,
    ctaStyle: "dark",
    checkoutPlan: "studio",
  },
];

export function Pricing() {
  const [yearly, setYearly] = useState(true);

  return (
    <section className="bg-surface/40" id="pricing">
      <div className="mx-auto max-w-[1200px] px-5 py-20 md:py-28 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-soft">
            Pricing
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            Plans that scale with your <span className="font-serif-italic">growth</span>
          </h2>
          <p className="mt-3 text-ink-soft">
            Start free. Upgrade when your reels start hitting six-figure views.
          </p>

          {/* Toggle */}
          <div className="mt-8 inline-flex items-center gap-3">
            <BillingToggle yearly={yearly} onChange={setYearly} />
            <span className="hidden rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
              Save 20% yearly
            </span>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {tiers.map((t) => (
            <PricingCard key={t.name} tier={t} yearly={yearly} />
          ))}
        </div>
      </div>
    </section>
  );
}

function BillingToggle({ yearly, onChange }: { yearly: boolean; onChange: (v: boolean) => void }) {
  return (
    <div
      role="tablist"
      aria-label="Billing period"
      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1 shadow-soft"
    >
      {[
        { v: false, label: "Monthly" },
        { v: true, label: "Yearly" },
      ].map((opt) => {
        const active = opt.v === yearly;
        return (
          <button
            key={opt.label}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.v)}
            className={`rounded-full px-5 py-1.5 text-sm font-medium transition-all ${
              active ? "gradient-brand text-white shadow-soft" : "text-ink-soft hover:text-foreground"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function PricingCard({ tier, yearly }: { tier: Tier; yearly: boolean }) {
  const isFree = tier.monthly === 0;
  const showYearly = yearly && tier.yearlyMonthly != null;
  const displayPrice = showYearly ? tier.yearlyMonthly! : tier.monthly;

  return (
    <article
      className={`relative flex flex-col rounded-2xl border bg-surface p-7 transition-all hover:-translate-y-1 ${
        tier.highlight
          ? "border-transparent shadow-glow [background:linear-gradient(white,white)_padding-box,var(--gradient-brand)_border-box]"
          : "border-border shadow-soft hover:shadow-lift"
      }`}
    >
      {tier.highlight && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full gradient-brand px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow-soft">
          Most Popular
        </span>
      )}

      <p className="text-sm font-semibold text-ink-soft">{tier.name}</p>

      <div className="mt-3 min-h-[64px]">
        <div className="flex items-end gap-1">
          <span className="text-4xl font-bold tracking-tight">
            ${displayPrice}
          </span>
          <span className="pb-1 text-sm text-ink-soft">{isFree ? "/forever" : "/month"}</span>
        </div>

        {showYearly && !isFree && (
          <p className="mt-1 text-xs text-ink-soft">
            <span className="line-through">${tier.monthly}/mo</span>
            <span className="ml-2">billed ${tier.yearlyTotal}/year</span>
          </p>
        )}
        {!showYearly && !isFree && (
          <p className="mt-1 text-xs text-ink-soft">
            or ${tier.yearlyMonthly}/mo billed yearly
          </p>
        )}
        {isFree && <p className="mt-1 text-xs text-ink-soft">No credit card required</p>}
      </div>

      <p className="mt-3 text-sm text-ink-soft">{tier.tagline}</p>

      <ul className="mt-6 flex-1 space-y-3 text-sm">
        {tier.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full gradient-brand text-white">
              <Check className="h-2.5 w-2.5" strokeWidth={3} />
            </span>
            <span className="text-foreground">{f}</span>
          </li>
        ))}
      </ul>

      {tier.checkoutPlan ? (
        <Link
          to="/checkout"
          search={{ plan: tier.checkoutPlan, billing: yearly ? "yearly" : "monthly" }}
          preload="intent"
          preloadDelay={0}
          className={`mt-7 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
            tier.ctaStyle === "gradient"
              ? "gradient-brand text-white shadow-soft"
              : tier.ctaStyle === "dark"
                ? "bg-foreground text-background hover:bg-foreground/90"
                : "border border-foreground text-foreground hover:bg-foreground hover:text-background"
          }`}
        >
          {tier.cta}
        </Link>
      ) : (
        <Link
          to="/signup"
          preload="intent"
          preloadDelay={0}
          className={`mt-7 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
            tier.ctaStyle === "gradient"
              ? "gradient-brand text-white shadow-soft"
              : tier.ctaStyle === "dark"
                ? "bg-foreground text-background hover:bg-foreground/90"
                : "border border-foreground text-foreground hover:bg-foreground hover:text-background"
          }`}
        >
          {tier.cta}
        </Link>
      )}
    </article>
  );
}
