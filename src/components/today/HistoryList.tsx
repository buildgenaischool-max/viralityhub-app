import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { HistoryEntry } from "@/data/today";

type Props = {
  entries: HistoryEntry[];
  total: number;
  onView: (entry: HistoryEntry) => void;
};

export function HistoryList({ entries, total, onView }: Props) {
  const empty = entries.length === 0;
  return (
    <Card className="border border-border bg-surface">
      <div className="px-5 py-4">
        <h3 className="text-sm font-semibold text-foreground">Past runs</h3>
      </div>
      {empty ? (
        <div className="border-t border-border px-5 py-10 text-center text-sm text-ink-soft">
          No past runs yet. Today's run will appear here tomorrow.
        </div>
      ) : (
        <>
          <ul className="divide-y divide-border border-t border-border">
            {entries.map((h) => (
              <li key={h.id}>
                <button
                  type="button"
                  onClick={() => onView(h)}
                  className="flex w-full items-center gap-4 px-5 py-2.5 text-left transition-colors hover:bg-muted/40"
                >
                  <span className="w-14 shrink-0 font-mono text-xs text-ink-soft">{h.date}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-foreground">{h.topic}</span>
                  <span className="hidden shrink-0 text-xs text-ink-soft sm:inline">
                    {h.versions} {h.versions === 1 ? "version" : "versions"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-soft" />
                </button>
              </li>
            ))}
          </ul>
          {total > entries.length && (
            <div className="border-t border-border px-5 py-3 text-center">
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft hover:text-foreground"
              >
                Show all {total} runs
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
