import { Link } from "@tanstack/react-router";
import { Settings2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getHeaderMeta } from "@/rpc/profile.functions";

const FALLBACK = {
  handle: "@you",
  todayLabel: new Date().toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }),
  monthlyCredits: 0,
  monthlyRuns: 0,
};

export function TopHeaderBar() {
  const { data } = useQuery({
    queryKey: ["header-meta"],
    queryFn: () => getHeaderMeta(),
    staleTime: 60_000,
  });
  const meta = data ?? FALLBACK;

  return (
    <div className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3 lg:px-8">
        <div className="flex items-baseline gap-2">
          <h1 className="text-base font-semibold tracking-tight text-foreground">Today</h1>
          <span className="text-xs text-ink-soft">· {meta.todayLabel}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
          <span className="font-medium text-foreground">{meta.handle}</span>
          <span>·</span>
          <span>{meta.monthlyCredits} cr this month</span>
          <span>·</span>
          <span>{meta.monthlyRuns} runs</span>
          <Link
            to="/setup"
            preload="intent"
            className="ml-1 inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Settings2 className="h-3 w-3" />
            Edit setup
          </Link>
        </div>
      </div>
    </div>
  );
}
