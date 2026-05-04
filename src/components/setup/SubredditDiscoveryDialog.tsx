import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SUBREDDIT_PLACEHOLDERS } from "@/data/setup";
import { searchSubreddits } from "@/rpc/setup.functions";

type SubredditOption = { name: string; subs?: string; matches?: number };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existing: string[];
  niche: string;
  keywords: string[];
  onSave: (selected: string[]) => void;
};

export function SubredditDiscoveryDialog({
  open,
  onOpenChange,
  existing,
  niche,
  keywords,
  onSave,
}: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SubredditOption[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSelected(new Set(existing));
    // Only re-seed when the dialog opens; toggling checkboxes inside the
    // dialog must not be overwritten by a re-render with the same `existing`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    searchSubreddits({
      data: {
        niche,
        keywords: keywords.filter((k) => k.trim().length > 0),
      },
    })
      .then((res) => {
        if (cancelled) return;
        setResults(res.results);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Couldn't reach Reddit");
        setResults([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, niche, keywords]);

  const toggle = (name: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const handleSave = () => {
    onSave(Array.from(selected));
    onOpenChange(false);
  };

  // Always show the user's existing subreddits so they can deselect them too.
  // Merge with search results (or the static placeholder fallback when Reddit
  // returns nothing), deduped by lowercased name. Search results win for
  // metadata since they carry real subs/matches counts.
  const baseResults: SubredditOption[] =
    results.length > 0
      ? results
      : SUBREDDIT_PLACEHOLDERS.map((s) => ({
          name: s.name,
          subs: s.subs,
          matches: s.matches,
        }));

  const merged = new Map<string, SubredditOption>();
  for (const name of existing) {
    merged.set(name.toLowerCase(), { name });
  }
  for (const r of baseResults) {
    merged.set(r.name.toLowerCase(), r);
  }
  const displayList = Array.from(merged.values());

  const usingFallback = results.length === 0 && !loading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Subreddits matching your keywords</DialogTitle>
          <DialogDescription>
            {loading
              ? "Searching Reddit for communities matching your niche and keywords…"
              : usingFallback
                ? error
                  ? `Couldn't reach Reddit (${error}). Showing suggestions instead.`
                  : "No live matches found. Showing suggestions instead."
                : "Pick the communities to include in your runs. You can add or remove later."}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <ul className="space-y-1.5 py-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <li
                key={i}
                className="h-12 animate-pulse rounded-lg border border-border bg-surface"
              />
            ))}
          </ul>
        ) : (
          <ul className="space-y-1.5 py-2">
            {displayList.map((s) => {
              const already = existing.some((e) => e.toLowerCase() === s.name.toLowerCase());
              const checked = selected.has(s.name);
              const hasMeta = s.subs !== undefined && s.matches !== undefined;
              return (
                <li
                  key={s.name}
                  className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3"
                >
                  <Checkbox
                    id={`sr-${s.name}`}
                    checked={checked}
                    onCheckedChange={() => toggle(s.name)}
                  />
                  <label htmlFor={`sr-${s.name}`} className="flex-1 cursor-pointer text-sm">
                    <span className="font-semibold text-foreground">r/{s.name}</span>
                    {hasMeta && (
                      <span className="ml-2 text-xs text-ink-soft">
                        {s.subs} subs · {s.matches} match{s.matches === 1 ? "" : "es"}
                      </span>
                    )}
                  </label>
                  {already && (
                    <span className="text-[10px] font-bold uppercase text-brand-purple">In your list</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="gradient-brand text-white hover:opacity-90"
          >
            Save selection
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
