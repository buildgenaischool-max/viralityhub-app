import { useMemo, useState } from "react";
import { ChevronDown, Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SignalRow, TopicChartRow } from "@/data/today";
import { cn } from "@/lib/utils";
import { TopicBarChart } from "./TopicBarChart";

type Platform = "instagram" | "reddit" | "twitter";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  signals: {
    instagram: SignalRow[];
    reddit: SignalRow[];
    twitter: SignalRow[];
  };
  topicChart: TopicChartRow[];
};

function fmtNum(n: number | null): string | null {
  if (n == null) return null;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function fmtDate(iso: string | null): string | null {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleString("en-US", { month: "short", day: "2-digit" });
  } catch {
    return null;
  }
}

function metaLine(s: SignalRow): string {
  const parts: string[] = [];
  const v = fmtNum(s.views);
  const l = fmtNum(s.likes);
  const c = fmtNum(s.comments);
  if (v) parts.push(`${v} views`);
  if (l) parts.push(`${l} likes`);
  if (c) parts.push(`${c} comments`);
  const d = fmtDate(s.postedAt);
  if (d) parts.push(d);
  return parts.join(" · ");
}

const PLATFORM_LABEL: Record<Platform, string> = {
  instagram: "Instagram",
  reddit: "Reddit",
  twitter: "Twitter",
};

const PLATFORM_LINK_LABEL: Record<Platform, string> = {
  instagram: "View on Instagram",
  reddit: "View on Reddit",
  twitter: "View on Twitter",
};

function bodyForSignal(s: SignalRow): React.ReactNode {
  if (s.platform === "instagram") {
    return s.hook ? (
      <p className="text-sm text-foreground/90">
        <span className="font-medium">Hook:</span> "{s.hook}"
      </p>
    ) : null;
  }
  if (s.platform === "reddit") {
    return s.excerpt ? (
      <p className="text-sm italic text-foreground/90">"{s.excerpt}"</p>
    ) : null;
  }
  const text = s.excerpt ?? s.hook;
  return text ? <p className="text-sm text-foreground/90">"{text}"</p> : null;
}

function titleForSignal(s: SignalRow): string {
  const handle = s.handle ?? (s.platform === "reddit" ? "" : "@unknown");
  const fallback = s.platform === "twitter" ? "(no text)" : "(no title)";
  const title = s.title || fallback;
  return handle ? `${handle} · "${title}"` : `"${title}"`;
}

export function CompetitorSignals({ open, onOpenChange, signals, topicChart }: Props) {
  const counts = {
    instagram: signals.instagram.length,
    reddit: signals.reddit.length,
    twitter: signals.twitter.length,
  };
  const hasAny = counts.instagram + counts.reddit + counts.twitter > 0;

  const defaultTab: Platform = useMemo(() => {
    const order: Platform[] = ["instagram", "reddit", "twitter"];
    const present = order.filter((p) => counts[p] > 0);
    if (present.length === 0) return "instagram";
    return present.reduce((best, p) => (counts[p] > counts[best] ? p : best), present[0]);
  }, [counts.instagram, counts.reddit, counts.twitter]);

  const [activeTab, setActiveTab] = useState<Platform>(defaultTab);

  return (
    <Card className="border border-border bg-surface">
      <Collapsible open={open} onOpenChange={onOpenChange}>
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
          >
            <span className="text-sm font-semibold text-foreground">Competitor signals</span>
            <ChevronDown
              className={cn("h-4 w-4 text-ink-soft transition-transform", open && "rotate-180")}
            />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="border-t border-border px-5 py-3">
            {!hasAny && (
              <p className="py-4 text-sm text-ink-soft">
                No competitor signals captured for this run.
              </p>
            )}

            {hasAny && (
              <Tabs
                value={activeTab}
                onValueChange={(v) => setActiveTab(v as Platform)}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-3">
                  {(["instagram", "reddit", "twitter"] as Platform[]).map((p) => (
                    <TabsTrigger key={p} value={p} disabled={counts[p] === 0}>
                      {PLATFORM_LABEL[p]}
                      <span className="ml-1.5 text-[11px] font-normal text-ink-soft">
                        {counts[p]}
                      </span>
                    </TabsTrigger>
                  ))}
                </TabsList>

                {(["instagram", "reddit", "twitter"] as Platform[]).map((p) => (
                  <TabsContent key={p} value={p} className="mt-3">
                    {signals[p].length === 0 ? (
                      <p className="py-4 text-sm text-ink-soft">
                        No {PLATFORM_LABEL[p]} signals for this run.
                      </p>
                    ) : (
                      <ol className="divide-y divide-border">
                        {signals[p].map((s, i) => (
                          <li key={s.id} className="py-3 first:pt-0 last:pb-0">
                            <div className="mb-1 flex items-center gap-2 text-[10px] font-medium uppercase tracking-wider text-ink-soft">
                              <span className="font-mono">#{i + 1}</span>
                              <span>{PLATFORM_LABEL[p]} post</span>
                            </div>
                            <h4 className="text-sm font-medium text-foreground">
                              {titleForSignal(s)}
                            </h4>
                            {metaLine(s) && (
                              <p className="mt-0.5 text-xs text-ink-soft">{metaLine(s)}</p>
                            )}
                            {bodyForSignal(s) && <div className="mt-2">{bodyForSignal(s)}</div>}
                            {s.url && (
                              <a
                                href={s.url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-pink hover:underline"
                              >
                                {PLATFORM_LINK_LABEL[p]}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </li>
                        ))}
                      </ol>
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            )}

            {topicChart.length > 0 && (
              <div className="mt-4 rounded-lg bg-muted/30 p-4">
                <TopicBarChart rows={topicChart} />
              </div>
            )}

            <Button
              variant="ghost"
              size="sm"
              className="mt-3 text-xs text-ink-soft hover:text-foreground"
              onClick={() => {
                console.log({ action: "download_raw_research" });
                toast.success("Raw research download started");
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Download raw research data
            </Button>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
