import { Progress } from "@/components/ui/progress";
import type { StrengthTier } from "@/data/setup";
import { cn } from "@/lib/utils";

type Props = {
  percent: number;
  tier: StrengthTier;
};

export function ProfileStrengthBar({ percent, tier }: Props) {
  return (
    <div className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <div className="mx-auto max-w-5xl px-5 py-3 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Profile Strength
            </span>
            <span className={cn("text-sm font-bold", tier.textClass)}>
              {percent}%
            </span>
            <span className={cn("hidden text-sm font-semibold sm:inline", tier.textClass)}>
              · {tier.label}
            </span>
          </div>
        </div>
        <Progress value={percent} className={cn("mt-1.5 h-2 bg-muted", tier.barClass)} />
        <p className="mt-1.5 truncate text-xs text-ink-soft">{tier.message}</p>
      </div>
    </div>
  );
}
