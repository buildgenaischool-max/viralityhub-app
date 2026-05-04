import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { listPlans, type PlanRow } from "@/rpc/billing.functions";

type Billing = "monthly" | "yearly";

export const plansQueryOptions = {
  queryKey: ["plans"] as const,
  queryFn: () => listPlans(),
  staleTime: 5 * 60_000,
};

export function PlanGrid() {
  const [billing, setBilling] = useState<Billing>("yearly");
  const { data: plans, isLoading } = useQuery(plansQueryOptions);

  const grouped = useMemo(() => groupByTier(plans ?? []), [plans]);

  if (isLoading) {
    return (
      <section className="bg-surface/40">
        <div className="mx-auto max-w-[1200px] px-5 py-20 text-center text-sm text-ink-soft lg:px-8">
          Loading plans…
        </div>
      </section>
    );
  }

  if (grouped.length === 0) {
    return (
      <section className="bg-surface/40">
        <div className="mx-auto max-w-[1200px] px-5 py-20 text-center text-sm text-ink-soft lg:px-8">
          No plans available right now.
        </div>
      </section>
    );
  }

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
          <div className="mt-8 inline-flex items-center gap-3">
            <BillingToggle value={billing} onChange={setBilling} />
            <span className="hidden rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
              Save with yearly
            </span>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {grouped.map((g, idx) => (
            <PlanCard
              key={g.tier}
              group={g}
              billing={billing}
              highlight={idx === 1 && grouped.length >= 3}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

type TierGroup = {
  tier: string;
  name: string;
  monthly: PlanRow | null;
  yearly: PlanRow | null;
};

function groupByTier(plans: PlanRow[]): TierGroup[] {
  const map = new Map<string, TierGroup>();
  for (const p of plans) {
    const g = map.get(p.tier) ?? {
      tier: p.tier,
      name: p.name,
      monthly: null,
      yearly: null,
    };
    if (p.interval === "yearly") g.yearly = p;
    else g.monthly = p;
    g.name = p.name;
    map.set(p.tier, g);
  }
  return Array.from(map.values()).sort((a, b) => {
    const ao = (a.monthly ?? a.yearly)?.displayOrder ?? 0;
    const bo = (b.monthly ?? b.yearly)?.displayOrder ?? 0;
    return ao - bo;
  });
}

function fmtUsd(cents: number) {
  if (cents === 0) return "0";
  const dollars = cents / 100;
  return Number.isInteger(dollars) ? String(dollars) : dollars.toFixed(2);
}

function PlanCard({
  group,
  billing,
  highlight,
}: {
  group: TierGroup;
  billing: Billing;
  highlight: boolean;
}) {
  const isFree = group.tier === "free";
  const monthly = group.monthly;
  const yearly = group.yearly;
  const hasYearly = !!yearly && yearly.priceUsdCents > 0;
  const showYearly = billing === "yearly" && hasYearly;

  const activePlan = isFree ? monthly ?? yearly : showYearly ? yearly : monthly;
  if (!activePlan) return null;

  const monthlyCents = monthly?.priceUsdCents ?? 0;
  const yearlyCents = yearly?.priceUsdCents ?? 0;
  const yearlyMonthlyCents = hasYearly ? Math.round(yearlyCents / 12) : null;
  const displayCents = isFree
    ? 0
    : showYearly
      ? yearlyMonthlyCents ?? monthlyCents
      : monthlyCents;

  return (
    <article
      className={`relative flex flex-col rounded-2xl border bg-surface p-7 transition-all hover:-translate-y-1 ${
        highlight
          ? "border-transparent shadow-glow [background:linear-gradient(white,white)_padding-box,var(--gradient-brand)_border-box]"
          : "border-border shadow-soft hover:shadow-lift"
      }`}
    >
      {highlight && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full gradient-brand px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow-soft">
          Most Popular
        </span>
      )}

      <p className="text-sm font-semibold text-ink-soft">{group.name}</p>

      <div className="mt-3 min-h-[64px]">
        <div className="flex items-end gap-1">
          <span className="text-4xl font-bold tracking-tight">${fmtUsd(displayCents)}</span>
          <span className="pb-1 text-sm text-ink-soft">{isFree ? "/forever" : "/month"}</span>
        </div>
        {!isFree && showYearly && (
          <p className="mt-1 text-xs text-ink-soft">
            {monthlyCents > 0 && (
              <span className="line-through">${fmtUsd(monthlyCents)}/mo</span>
            )}
            <span className="ml-2">billed ${fmtUsd(yearlyCents)}/year</span>
          </p>
        )}
        {!isFree && !showYearly && hasYearly && (
          <p className="mt-1 text-xs text-ink-soft">
            or ${fmtUsd(yearlyMonthlyCents ?? 0)}/mo billed yearly
          </p>
        )}
        {isFree && <p className="mt-1 text-xs text-ink-soft">No credit card required</p>}
      </div>

      <p className="mt-3 text-sm text-ink-soft">
        {activePlan.monthlyCredits} credits / month
      </p>

      <ul className="mt-6 flex-1 space-y-3 text-sm">
        {activePlan.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full gradient-brand text-white">
              <Check className="h-2.5 w-2.5" strokeWidth={3} />
            </span>
            <span className="text-foreground">{f}</span>
          </li>
        ))}
      </ul>

      {isFree ? (
        <button
          type="button"
          disabled
          className="mt-7 inline-flex w-full cursor-default items-center justify-center rounded-full border border-border px-5 py-3 text-sm font-semibold text-ink-soft"
        >
          Current default
        </button>
      ) : (
        <Link
          to="/checkout"
          search={{
            plan: "creator",
            billing: showYearly ? "yearly" : "monthly",
            planId: activePlan.id,
          }}
          preload="intent"
          preloadDelay={0}
          className={`mt-7 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
            highlight
              ? "gradient-brand text-white shadow-soft"
              : "bg-foreground text-background hover:bg-foreground/90"
          }`}
        >
          Choose {group.name}
        </Link>
      )}
    </article>
  );
}

function BillingToggle({
  value,
  onChange,
}: {
  value: Billing;
  onChange: (v: Billing) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Billing period"
      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1 shadow-soft"
    >
      {(["monthly", "yearly"] as const).map((opt) => {
        const active = opt === value;
        return (
          <button
            key={opt}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt)}
            className={`rounded-full px-5 py-1.5 text-sm font-medium capitalize transition-all ${
              active ? "gradient-brand text-white shadow-soft" : "text-ink-soft hover:text-foreground"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
