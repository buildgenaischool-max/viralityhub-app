import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  FileText,
  Film,
  Gem,
  Lock,
  Plus,
  RefreshCw,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { UpgradeDialog, type UpgradeReason } from "@/components/app/UpgradeDialog";
import { usePlan } from "@/data/plan";
import {
  getCreditLedger,
  getUsageThisMonth,
  type LedgerEntry,
  type UsageBucket,
} from "@/rpc/credits.functions";

export const Route = createFileRoute("/_app/credits")({
  head: () => ({
    meta: [
      { title: "Credits & usage — ViralityHub" },
      {
        name: "description",
        content:
          "Track your ViralityHub credits, see what they were spent on this month, and top up or upgrade your plan when you need more.",
      },
      { property: "og:title", content: "Credits & usage — ViralityHub" },
    ],
  }),
  component: CreditsPage,
});

type ReasonStyle = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  bg: string;
};

const REASON_STYLE: Record<string, ReasonStyle> = {
  reel_analysis: { label: "Reel analysis", icon: Film, accent: "text-brand-pink", bg: "bg-brand-pink/10" },
  transcript: { label: "Transcript & breakdown", icon: FileText, accent: "text-brand-purple", bg: "bg-brand-purple/10" },
  script_rewrite: { label: "Script rewrite", icon: Wand2, accent: "text-brand-orange", bg: "bg-brand-orange/10" },
  reel_unlock: { label: "Reel unlock", icon: Lock, accent: "text-brand-pink", bg: "bg-brand-pink/10" },
  run_research: { label: "Daily research", icon: Sparkles, accent: "text-brand-purple", bg: "bg-brand-purple/10" },
  run_script: { label: "Daily script", icon: Wand2, accent: "text-brand-orange", bg: "bg-brand-orange/10" },
  regen: { label: "Regenerate", icon: RefreshCw, accent: "text-brand-pink", bg: "bg-brand-pink/10" },
  adjustment: { label: "Adjustment", icon: Zap, accent: "text-ink-soft", bg: "bg-muted" },
  monthly_grant: { label: "Monthly grant", icon: Plus, accent: "text-emerald-600", bg: "bg-emerald-500/10" },
  topup: { label: "Top-up", icon: Plus, accent: "text-emerald-600", bg: "bg-emerald-500/10" },
  refund: { label: "Refund", icon: Plus, accent: "text-emerald-600", bg: "bg-emerald-500/10" },
};

function styleFor(reason: string): ReasonStyle {
  return (
    REASON_STYLE[reason] ?? {
      label: reason.replace(/_/g, " "),
      icon: Zap,
      accent: "text-ink-soft",
      bg: "bg-muted",
    }
  );
}

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const diffSec = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (diffSec < 60) return "just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86_400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 86_400 * 2) return "Yesterday";
  if (diffSec < 86_400 * 7) return `${Math.floor(diffSec / 86_400)}d ago`;
  if (diffSec < 86_400 * 30) return `${Math.floor(diffSec / (86_400 * 7))}w ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function targetFor(entry: LedgerEntry): string {
  if (entry.reelRef) return entry.reelRef;
  if (entry.handle) return entry.handle;
  if (entry.topic) return entry.topic;
  if (entry.refTable && entry.refId) return `${entry.refTable} · ${entry.refId.slice(0, 8)}`;
  if (entry.refTable) return entry.refTable;
  return "—";
}

const PAGE_SIZE = 25;

const TOP_UPS = [
  { credits: 50, price: "₹199", note: "Quick top-up" },
  { credits: 200, price: "₹699", note: "Best value", best: true },
  { credits: 500, price: "₹1,499", note: "Power user" },
];

const FAQ = [
  {
    q: "How do credits work?",
    a: "Each action — analyzing a reel, generating a transcript breakdown, or rewriting a script — costs a small number of credits. Reel analysis and transcripts cost 1 credit each. Script rewrites cost 2 credits. You can see exactly where credits go in the activity log above.",
  },
  {
    q: "Do unused credits roll over?",
    a: "On the Free plan, credits reset every month and don't roll over. Paid plans include a larger monthly allotment plus the option to buy add-on credits that never expire.",
  },
  {
    q: "What happens when I run out?",
    a: "You'll still be able to browse creators, watchlists, and your saved scripts — but new analyses and rewrites will be paused until your credits reset or you top up.",
  },
  {
    q: "Can I downgrade later?",
    a: "Yes. You can change or cancel your plan anytime from the Plans page. Your remaining credits stay available until the end of the billing period.",
  },
];

function CreditsPage() {
  const PLAN = usePlan();
  const [page, setPage] = useState(1);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<UpgradeReason>("generic");

  const usageQuery = useQuery({
    queryKey: ["usage-this-month"],
    queryFn: () => getUsageThisMonth(),
    staleTime: 30_000,
  });

  const ledgerQuery = useQuery({
    queryKey: ["credit-ledger", page, PAGE_SIZE],
    queryFn: () => getCreditLedger({ data: { page, pageSize: PAGE_SIZE } }),
    staleTime: 15_000,
  });

  const usage: UsageBucket[] = usageQuery.data ?? [];
  const totalUsed = usage.reduce((sum, b) => sum + b.totalSpent, 0);
  const usedPct = PLAN.included > 0 ? Math.round((PLAN.used / PLAN.included) * 100) : 0;

  const openUpgrade = (reason: UpgradeReason) => {
    setUpgradeReason(reason);
    setUpgradeOpen(true);
  };

  return (
    <div className="relative">
      <div
        className="absolute inset-x-0 top-0 -z-10 h-[360px]"
        style={{ backgroundImage: "var(--gradient-brand-soft)" }}
        aria-hidden="true"
      />
      <div
        className="halo-bg absolute -top-32 left-1/2 -z-10 h-[420px] w-[420px] -translate-x-1/2 rounded-full blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto w-full max-w-[1200px] px-5 py-10 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border/60 bg-surface/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-soft backdrop-blur">
            <Gem className="h-3 w-3 text-brand-pink" />
            Credits & usage
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Track what's left,{" "}
            <span className="font-serif-italic gradient-text">where it went</span>, and top up.
          </h1>
          <p className="mt-1 text-sm text-ink-soft md:text-base">
            See your remaining balance, recent activity, and grab more credits when you need them.
          </p>
        </div>

        {/* Hero balance + side stats */}
        <div className="mt-8 grid gap-4 md:grid-cols-5">
          <div
            className="relative overflow-hidden rounded-3xl p-6 text-white shadow-lift md:col-span-3"
            style={{ backgroundImage: "var(--gradient-brand)" }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide backdrop-blur">
                <Crown className="h-3 w-3" />
                {PLAN.name} plan
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/80">
                <RefreshCw className="h-3 w-3" />
                Resets {PLAN.resetDate}
              </span>
            </div>
            <p className="mt-5 text-5xl font-bold leading-none tracking-tight">
              {PLAN.remaining}
              <span className="text-2xl font-semibold text-white/70"> / {PLAN.included}</span>
            </p>
            <p className="mt-1 text-sm font-medium text-white/80">credits remaining this month</p>
            <div className="mt-5">
              <Progress
                value={usedPct}
                className="h-2 bg-white/20 [&>div]:bg-white"
              />
              <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-white/70">
                <span>{usedPct}% used</span>
                <span>Resets in {PLAN.daysToReset} days</span>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openUpgrade("credits-empty")}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-foreground shadow-soft transition-transform hover:scale-[1.02]"
              >
                <Plus className="h-4 w-4" />
                Buy more credits
              </button>
              <button
                type="button"
                onClick={() => openUpgrade("generic")}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
              >
                Upgrade plan
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:col-span-2 md:grid-cols-1">
            <SideStat
              label="Used this month"
              value={`${PLAN.used}`}
              hint={`of ${PLAN.included} credits`}
            />
            <SideStat
              label="Resets in"
              value={`${PLAN.daysToReset}d`}
              hint={PLAN.resetDate}
            />
            <SideStat
              label="Current plan"
              value={PLAN.name}
              hint="Manage plan →"
              to="/upgrade"
            />
          </div>
        </div>

        {/* Usage by activity */}
        <section className="mt-10">
          <SectionHeader
            icon={<Sparkles className="h-5 w-5 text-brand-purple" />}
            title="Usage by activity"
            subtitle="Where this month's credits went"
          />
          <div className="rounded-2xl border border-border/70 bg-surface shadow-soft">
            {usageQuery.isLoading && (
              <div className="p-6 text-center text-sm text-ink-soft">Loading usage…</div>
            )}
            {!usageQuery.isLoading && usage.length === 0 && (
              <div className="p-6 text-center text-sm text-ink-soft">
                No credits spent this month yet.
              </div>
            )}
            {usage.map((bucket, idx) => {
              const style = styleFor(bucket.reason);
              const Icon = style.icon;
              const pct = totalUsed > 0 ? Math.round((bucket.totalSpent / totalUsed) * 100) : 0;
              const perAction = bucket.count > 0
                ? Math.round((bucket.totalSpent / bucket.count) * 10) / 10
                : 0;
              return (
                <div
                  key={bucket.reason}
                  className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 ${
                    idx < usage.length - 1 ? "border-b border-border/60" : ""
                  }`}
                >
                  <div className="flex items-center gap-3 sm:w-56">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.bg}`}
                    >
                      <Icon className={`h-4 w-4 ${style.accent}`} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {style.label}
                      </p>
                      <p className="text-[11px] font-medium text-ink-soft">
                        {bucket.count} actions × {perAction} cr avg
                      </p>
                    </div>
                  </div>
                  <div className="flex-1">
                    <Progress
                      value={pct}
                      className="h-2 bg-muted [&>div]:bg-[image:var(--gradient-brand)]"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2 sm:w-32 sm:justify-end">
                    <span className="text-base font-bold text-foreground">
                      {bucket.totalSpent} cr
                    </span>
                    <span className="text-[11px] font-medium text-ink-soft">({pct}%)</span>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center justify-between border-t border-border/60 bg-muted/30 px-4 py-3 text-xs font-semibold text-ink-soft">
              <span>Total this month</span>
              <span className="text-sm font-bold text-foreground">
                {totalUsed} of {PLAN.included} credits
              </span>
            </div>
          </div>
        </section>

        {/* Recent activity */}
        <section className="mt-10">
          <SectionHeader
            icon={<RefreshCw className="h-5 w-5 text-brand-pink" />}
            title="Recent activity"
            subtitle={
              ledgerQuery.data
                ? `${ledgerQuery.data.total} total transactions`
                : "Loading…"
            }
          />
          <div className="overflow-hidden rounded-2xl border border-border/70 bg-surface shadow-soft">
            {ledgerQuery.isLoading && (
              <div className="p-6 text-center text-sm text-ink-soft">Loading activity…</div>
            )}
            {!ledgerQuery.isLoading && (ledgerQuery.data?.entries.length ?? 0) === 0 && (
              <div className="p-6 text-center text-sm text-ink-soft">
                No credit activity yet.
              </div>
            )}
            {(ledgerQuery.data?.entries.length ?? 0) > 0 && (
              <>
                {/* Desktop table */}
                <table className="hidden w-full sm:table">
                  <thead>
                    <tr className="border-b border-border/60 bg-muted/30 text-[11px] font-bold uppercase tracking-wide text-ink-soft">
                      <th className="px-4 py-2.5 text-left">When</th>
                      <th className="px-4 py-2.5 text-left">Activity</th>
                      <th className="px-4 py-2.5 text-left">Target</th>
                      <th className="px-4 py-2.5 text-right">Δ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ledgerQuery.data!.entries.map((row) => {
                      const style = styleFor(row.reason);
                      const positive = row.delta > 0;
                      return (
                        <tr
                          key={row.id}
                          className="border-b border-border/40 last:border-b-0 transition-colors hover:bg-muted/30"
                        >
                          <td className="px-4 py-3 text-xs font-medium text-ink-soft" title={new Date(row.createdAt).toLocaleString()}>
                            {relativeTime(row.createdAt)}
                          </td>
                          <td className="px-4 py-3 text-sm font-semibold text-foreground">
                            {style.label}
                          </td>
                          <td className="px-4 py-3 text-sm text-ink-soft">
                            {targetFor(row)}
                          </td>
                          <td
                            className={`px-4 py-3 text-right text-sm font-bold ${
                              positive ? "text-emerald-600" : "text-foreground"
                            }`}
                          >
                            {positive ? "+" : "−"}
                            {Math.abs(row.delta)} cr
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {/* Mobile cards */}
                <ul className="divide-y divide-border/60 sm:hidden">
                  {ledgerQuery.data!.entries.map((row) => {
                    const style = styleFor(row.reason);
                    const positive = row.delta > 0;
                    return (
                      <li key={row.id} className="flex items-start justify-between gap-3 p-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">{style.label}</p>
                          <p className="truncate text-xs text-ink-soft">{targetFor(row)}</p>
                          <p className="mt-1 text-[11px] font-medium text-ink-soft/80">
                            {relativeTime(row.createdAt)}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 text-sm font-bold ${
                            positive ? "text-emerald-600" : "text-foreground"
                          }`}
                        >
                          {positive ? "+" : "−"}
                          {Math.abs(row.delta)} cr
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {/* Pagination */}
                <div className="flex items-center justify-between border-t border-border/60 bg-muted/30 px-4 py-3 text-xs font-medium text-ink-soft">
                  <span>
                    Page {ledgerQuery.data!.page} ·{" "}
                    {(ledgerQuery.data!.page - 1) * ledgerQuery.data!.pageSize + 1}–
                    {(ledgerQuery.data!.page - 1) * ledgerQuery.data!.pageSize +
                      ledgerQuery.data!.entries.length}{" "}
                    of {ledgerQuery.data!.total}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background px-3 py-1.5 font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={!ledgerQuery.data!.hasMore}
                      onClick={() => setPage((p) => p + 1)}
                      className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background px-3 py-1.5 font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Top-ups & plans */}
        <section className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-border/70 bg-surface p-6 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-pink/10">
                <Plus className="h-4 w-4 text-brand-pink" />
              </span>
              <div>
                <h3 className="text-base font-bold tracking-tight text-foreground">
                  Buy add-on credits
                </h3>
                <p className="text-xs text-ink-soft">One-time top-ups · never expire on paid plans</p>
              </div>
            </div>
            <ul className="mt-5 space-y-2">
              {TOP_UPS.map((tier) => (
                <li
                  key={tier.credits}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3 transition-colors ${
                    tier.best
                      ? "border-brand-pink/40 bg-brand-pink/5"
                      : "border-border/70 bg-background hover:bg-muted/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-foreground">{tier.credits} cr</span>
                    {tier.best && (
                      <span className="rounded-full gradient-brand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        Best value
                      </span>
                    )}
                    <span className="hidden text-xs text-ink-soft sm:inline">{tier.note}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-foreground">{tier.price}</span>
                    <button
                      type="button"
                      onClick={() => openUpgrade("credits-empty")}
                      className="rounded-full bg-foreground px-3 py-1.5 text-xs font-semibold text-background transition-opacity hover:opacity-90"
                    >
                      Buy
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="relative overflow-hidden rounded-3xl p-6 text-white shadow-lift"
            style={{ backgroundImage: "var(--gradient-brand)" }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide backdrop-blur">
              <Crown className="h-3 w-3" />
              Upgrade
            </span>
            <h3 className="mt-4 text-2xl font-bold tracking-tight">Pro plan</h3>
            <p className="mt-1 text-sm text-white/85">
              Unlimited reels & rewrites, 25 tracked creators, priority analysis.
            </p>
            <ul className="mt-4 space-y-1.5 text-sm text-white/90">
              <li className="flex items-center gap-2">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-white" />
                Unlimited reel analysis
              </li>
              <li className="flex items-center gap-2">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-white" />
                Unlimited script rewrites
              </li>
              <li className="flex items-center gap-2">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-white" />
                Priority queue & faster results
              </li>
            </ul>
            <Link
              to="/pricing"
              preload="intent"
              className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-foreground shadow-soft transition-transform hover:scale-[1.02]"
            >
              See plans
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-10">
          <SectionHeader
            icon={<Gem className="h-5 w-5 text-brand-orange" />}
            title="Credits FAQ"
            subtitle="Everything you might be wondering about"
          />
          <div className="rounded-2xl border border-border/70 bg-surface px-5 shadow-soft">
            <Accordion type="single" collapsible className="w-full">
              {FAQ.map((item, idx) => (
                <AccordionItem
                  key={item.q}
                  value={`item-${idx}`}
                  className={idx === FAQ.length - 1 ? "border-b-0" : ""}
                >
                  <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-ink-soft">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </div>

      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        reason={upgradeReason}
      />
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
          {icon}
          {title}
        </h2>
        {subtitle && <p className="mt-0.5 text-xs text-ink-soft">{subtitle}</p>}
      </div>
    </div>
  );
}

function SideStat({
  label,
  value,
  hint,
  to,
}: {
  label: string;
  value: string;
  hint?: string;
  to?: "/upgrade";
}) {
  const inner = (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-border/70 bg-surface p-4 shadow-soft transition-all hover:shadow-lift">
      <p className="text-[11px] font-bold uppercase tracking-wide text-ink-soft">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs font-medium text-ink-soft">{hint}</p>}
    </div>
  );
  if (to) {
    return (
      <Link to={to} preload="intent" className="block h-full">
        {inner}
      </Link>
    );
  }
  return inner;
}
