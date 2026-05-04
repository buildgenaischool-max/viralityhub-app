import { Link } from "@tanstack/react-router";
import { Play, Settings2, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EMPTY_RUN_ESTIMATE } from "@/data/today";
import { getHeaderMeta } from "@/rpc/profile.functions";
import { getTier } from "@/data/setup";

type Props = {
  onStart: () => void;
  starting?: boolean;
};

export function EmptyHero({ onStart, starting }: Props) {
  const { data } = useQuery({
    queryKey: ["header-meta"],
    queryFn: () => getHeaderMeta(),
    staleTime: 60_000,
  });
  const profileStrengthPct = data?.profileStrengthPct ?? 0;
  const tier = getTier(profileStrengthPct);

  return (
    <Card
      className="border border-border p-8 text-center shadow-soft"
      style={{ backgroundImage: "var(--gradient-brand-soft)" }}
    >
      <div className="mx-auto max-w-md space-y-4">
        <span className="text-4xl">👋</span>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Run your first research
        </h2>
        <div className="flex justify-center gap-4 text-sm text-ink-soft">
          <span>
            Estimated cost:{" "}
            <span className="font-semibold text-foreground">
              ~{EMPTY_RUN_ESTIMATE.estCredits} credits
            </span>
          </span>
          <span>·</span>
          <span>
            ~<span className="font-semibold text-foreground">{EMPTY_RUN_ESTIMATE.estSeconds}s</span>
          </span>
        </div>
        <p className="text-sm text-ink-soft">
          We'll scrape your competitors, analyze patterns, and write your first reel script.
        </p>
        <Button
          onClick={onStart}
          size="lg"
          disabled={starting}
          className="gradient-brand text-white hover:opacity-90"
        >
          {starting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          {starting ? "Starting…" : "Start research"}
        </Button>

        <div className="mt-6 rounded-xl border border-border bg-surface p-4 text-left">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-foreground">
              Profile strength: {profileStrengthPct}%
            </span>
            <span className={`font-medium ${tier.textClass}`}>{tier.label}</span>
          </div>
          <Progress value={profileStrengthPct} className={`h-1.5 bg-muted ${tier.barClass}`} />
          <Link
            to="/setup"
            preload="intent"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink-soft hover:text-foreground"
          >
            <Settings2 className="h-3 w-3" />
            Review setup
          </Link>
        </div>
      </div>
    </Card>
  );
}
