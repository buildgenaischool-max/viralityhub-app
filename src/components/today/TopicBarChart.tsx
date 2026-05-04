import type { TopicChartRow } from "@/data/today";

type Props = {
  rows: TopicChartRow[];
};

export function TopicBarChart({ rows }: Props) {
  if (rows.length === 0) {
    return (
      <p className="text-xs text-ink-soft">
        No topic signals yet — they'll appear here once a run completes.
      </p>
    );
  }
  const max = Math.max(1, ...rows.map((t) => t.count));
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
        Top topics by signal count
      </p>
      <ul className="space-y-2.5">
        {rows.map((t) => {
          const pct = (t.count / max) * 100;
          return (
            <li key={t.rank} className="space-y-1 text-xs">
              <div className="flex items-start gap-2">
                <span className="w-5 shrink-0 text-right font-mono text-ink-soft">#{t.rank}</span>
                <span className="min-w-0 flex-1 break-words font-medium leading-snug text-foreground">
                  {t.topic}
                </span>
                <span className="w-10 shrink-0 text-right font-mono font-semibold text-foreground">
                  {t.count}
                </span>
              </div>
              <div className="ml-7 mr-12 h-3 overflow-hidden rounded-full bg-muted/60">
                <div
                  className="h-full rounded-full bg-[image:var(--gradient-brand)]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
