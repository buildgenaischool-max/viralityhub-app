import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Crown,
  Film,
  Infinity as InfinityIcon,
  Sparkles,
  Users,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type UpgradeReason =
  | "creators-limit"
  | "credits-empty"
  | "watchlists-limit"
  | "rewrite-locked"
  | "export-locked"
  | "generic";

type UpgradeCopy = {
  badge: string;
  badgeIcon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
};

const COPY: Record<UpgradeReason, UpgradeCopy> = {
  "creators-limit": {
    badge: "Creator limit reached",
    badgeIcon: Users,
    title: "You're tracking the max for Free",
    description:
      "Free includes 5 tracked creators. Upgrade to Pro to track up to 25 — or unlimited on Business.",
  },
  "credits-empty": {
    badge: "Out of credits",
    badgeIcon: Zap,
    title: "You've used this month's credits",
    description:
      "Your 30 free credits reset next month. Upgrade now to keep analyzing reels and generating rewrites without waiting.",
  },
  "watchlists-limit": {
    badge: "Watchlist limit reached",
    badgeIcon: Sparkles,
    title: "Free includes 3 watchlists",
    description:
      "Upgrade to Pro to create unlimited watchlists and group creators by niche, strategy, or campaign.",
  },
  "rewrite-locked": {
    badge: "Pro feature",
    badgeIcon: Wand2,
    title: "Script rewrites are a Pro feature",
    description:
      "Generate punchier hooks, restructure pacing, and remix winning reels in your own voice — unlimited on Pro.",
  },
  "export-locked": {
    badge: "Pro feature",
    badgeIcon: Film,
    title: "Exporting reports is a Pro feature",
    description:
      "Export reel breakdowns, watchlist insights, and creator scorecards as PDF or CSV — Pro and above.",
  },
  generic: {
    badge: "Upgrade to Pro",
    badgeIcon: Crown,
    title: "Unlock the full ViralityHub workspace",
    description:
      "Track more creators, generate unlimited rewrites, and get faster analysis on every reel.",
  },
};

const PLAN_FEATURES: { label: string; free: string; pro: string; highlight?: boolean }[] = [
  { label: "Tracked creators", free: "5", pro: "25" },
  { label: "Reel analysis", free: "30 / mo", pro: "Unlimited", highlight: true },
  { label: "Script rewrites", free: "Limited", pro: "Unlimited", highlight: true },
  { label: "Watchlists", free: "3", pro: "Unlimited" },
  { label: "Export reports", free: "—", pro: "PDF + CSV" },
  { label: "Priority queue", free: "—", pro: "Yes" },
];

const PRO_PERKS = [
  "Unlimited reel analysis & transcripts",
  "Unlimited script rewrites in your tone",
  "Track up to 25 creators",
  "Priority analysis queue",
  "Export PDF / CSV reports",
];

export function UpgradeDialog({
  open,
  onOpenChange,
  reason = "generic",
  allowDismiss = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason?: UpgradeReason;
  /** Whether the user can stay on Free and continue. Hides the dismiss button when false. */
  allowDismiss?: boolean;
}) {
  const copy = COPY[reason];
  const BadgeIcon = copy.badgeIcon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-0 overflow-hidden p-0 sm:rounded-3xl">
        {/* Hero */}
        <div
          className="relative overflow-hidden px-6 pb-6 pt-7 text-white sm:px-8 sm:pt-8"
          style={{ backgroundImage: "var(--gradient-brand)" }}
        >
          <div
            className="halo-bg pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-40 blur-2xl"
            aria-hidden="true"
          />
          <DialogHeader className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide backdrop-blur">
                <BadgeIcon className="h-3 w-3" />
                {copy.badge}
              </span>
              {allowDismiss && (
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close"
                  className="rounded-full bg-white/10 p-1.5 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <DialogTitle className="text-left text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {copy.title}
            </DialogTitle>
            <DialogDescription className="text-left text-sm leading-relaxed text-white/85 sm:text-base">
              {copy.description}
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="space-y-5 px-6 py-6 sm:px-8">
          {/* What unlocks */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-soft">
              What you unlock with Pro
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {PRO_PERKS.map((perk) => (
                <li
                  key={perk}
                  className="flex items-start gap-2 rounded-xl border border-border/60 bg-surface/60 px-3 py-2"
                >
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full gradient-brand">
                    <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                  </span>
                  <span className="text-xs font-medium text-foreground">{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Compact comparison */}
          <div className="overflow-hidden rounded-2xl border border-border/70">
            <div className="grid grid-cols-3 border-b border-border/60 bg-muted/40 text-[11px] font-bold uppercase tracking-wide text-ink-soft">
              <div className="px-3 py-2">Feature</div>
              <div className="px-3 py-2 text-center">Free</div>
              <div className="bg-brand-pink/5 px-3 py-2 text-center text-brand-pink">
                Pro
              </div>
            </div>
            <div className="divide-y divide-border/50">
              {PLAN_FEATURES.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-3 items-center text-xs sm:text-sm"
                >
                  <div className="px-3 py-2.5 font-medium text-foreground">{row.label}</div>
                  <div className="px-3 py-2.5 text-center font-medium text-ink-soft">
                    {row.free}
                  </div>
                  <div
                    className={`px-3 py-2.5 text-center font-bold ${
                      row.highlight ? "bg-brand-pink/5 text-brand-pink" : "text-foreground"
                    }`}
                  >
                    {row.pro === "Unlimited" ? (
                      <span className="inline-flex items-center justify-center gap-1">
                        <InfinityIcon className="h-3.5 w-3.5" />
                        <span>Unlimited</span>
                      </span>
                    ) : (
                      row.pro
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer CTAs */}
        <DialogFooter className="flex-col-reverse gap-2 border-t border-border/60 bg-muted/20 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2">
            <Link
              to="/upgrade"
              preload="intent"
              onClick={() => onOpenChange(false)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-soft transition-colors hover:text-foreground"
            >
              See full plans
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {allowDismiss && (
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-muted hover:text-foreground"
              >
                Continue on Free
              </button>
            )}
            <Link
              to="/upgrade"
              preload="intent"
              onClick={() => onOpenChange(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-transform hover:scale-[1.02]"
            >
              <Crown className="h-4 w-4" />
              Upgrade to Pro
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
