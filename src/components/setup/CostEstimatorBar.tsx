import { useState } from "react";
import { ChevronDown, ChevronUp, Wallet } from "lucide-react";
import { COST_RATES, fmtCr, type CostBreakdown } from "@/data/setup";
import { cn } from "@/lib/utils";

type Props = {
  cost: CostBreakdown;
};

export function CostEstimatorBar({ cost }: Props) {
  const [open, setOpen] = useState(false);

  const cadenceLabel =
    cost.cadence === "daily"
      ? "Daily"
      : cost.cadence === "weekly"
        ? "Weekly"
        : "Monthly";

  return (
    <div className="sticky bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <div className="mx-auto max-w-5xl px-5 py-3 lg:px-8">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <Wallet className="h-4 w-4 shrink-0 text-brand-pink" />
            <span className="font-semibold text-foreground">
              Est. {fmtCr(cost.totalPerRun)}/run
            </span>
            <span className="hidden text-ink-soft sm:inline">
              · {cadenceLabel}: ~{cost.totalPerMonth.toFixed(1)} cr/mo
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft">
            {open ? "Hide" : "Show"} breakdown
            {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </span>
        </button>

        <div
          className={cn(
            "grid transition-all",
            open ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <div className="rounded-xl border border-border bg-muted/40 p-3">
              <Row
                icon="📸"
                label="Instagram"
                math={`${cost.numCreators} creators × ${cost.reelsPerCreator} reels × ${COST_RATES.perReelInstagram} cr`}
                value={cost.ig}
              />
              <Row
                icon="🤖"
                label="Whisper"
                math={`${cost.totalReels} reels × ${COST_RATES.perReelWhisper} cr`}
                value={cost.whisper}
              />
              <Row
                icon="👽"
                label="Reddit"
                math={`${cost.numKeywords} keywords × ${COST_RATES.redditResultsPerKeyword} results × ${COST_RATES.perRedditResult} cr`}
                value={cost.reddit}
              />
              <Row
                icon="🐦"
                label="Twitter"
                math={`min(${COST_RATES.maxTweets}, ${cost.numKeywords} × ${COST_RATES.tweetsPerKeyword}) × ${COST_RATES.perTweet} cr`}
                value={cost.twitter}
              />
              <Row
                icon="🎬"
                label="Script generation"
                math="fixed per run"
                value={cost.script}
              />
              <div className="mt-2 border-t border-border pt-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">Total per run</span>
                  <span className="font-bold text-foreground">~{fmtCr(cost.totalPerRun)}</span>
                </div>
                <div className="mt-0.5 flex items-center justify-between text-ink-soft">
                  <span>{cadenceLabel} cadence ({cost.runsPerMonth} runs/mo)</span>
                  <span>~{cost.totalPerMonth.toFixed(1)} cr/mo</span>
                </div>
              </div>
              <p className="mt-2 text-[10px] italic text-ink-soft">
                Estimates only. Actuals vary based on real source availability.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({
  icon,
  label,
  math,
  value,
}: {
  icon: string;
  label: string;
  math: string;
  value: number;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1 text-xs">
      <div className="flex min-w-0 items-baseline gap-1.5">
        <span>{icon}</span>
        <span className="font-semibold text-foreground">{label}</span>
        <span className="truncate text-ink-soft">{math}</span>
      </div>
      <span className="shrink-0 font-mono font-semibold text-foreground">
        {fmtCr(value)}
      </span>
    </div>
  );
}
