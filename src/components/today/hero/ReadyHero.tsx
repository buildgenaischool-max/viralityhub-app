import { RefreshCw, Mail, ChevronDown, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TodayTopic } from "@/data/today";
import { cn } from "@/lib/utils";

type Props = {
  onRunAgain: () => void;
  onEmailReport: () => void;
  topics: TodayTopic[];
  currentTopicId: string | null;
  onSwitchTopic: (id: string) => void;
  onGenerateTopic: (id: string) => void;
  ranAtLabel: string | null; // e.g. "9:14 AM"
  costLabel: string | null; // e.g. "6 credits"
  nextRunLabel: string; // e.g. "tomorrow 9:00 AM"
};

export function ReadyHero({
  onRunAgain,
  onEmailReport,
  topics,
  currentTopicId,
  onSwitchTopic,
  onGenerateTopic,
  ranAtLabel,
  costLabel,
  nextRunLabel,
}: Props) {
  const currentTopic = topics.find((t) => t.id === currentTopicId);
  const title = currentTopic?.title ?? topics[0]?.title ?? "Today's run";

  const subtitleParts: string[] = [];
  if (ranAtLabel) subtitleParts.push(`Auto-ran ${ranAtLabel}`);
  if (costLabel) subtitleParts.push(costLabel);
  if (nextRunLabel) subtitleParts.push(`Next run ${nextRunLabel}`);

  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
      <div className="min-w-0 flex-1">
        {topics.length > 0 ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="group inline-flex max-w-full items-center gap-2 rounded-md text-left transition-colors hover:opacity-80"
              >
                <h2 className="truncate text-2xl font-bold tracking-tight text-foreground">
                  {title}
                </h2>
                <ChevronDown className="h-5 w-5 shrink-0 text-ink-soft transition-transform group-data-[state=open]:rotate-180" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[520px] max-w-[calc(100vw-2rem)] p-0">
              <div className="border-b border-border px-4 py-2.5 text-xs font-medium text-ink-soft">
                Today's research surfaced {topics.length} topics
              </div>
              <div className="py-1">
                {topics.map((t) => {
                  const isCurrent = t.id === currentTopicId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        if (isCurrent) return;
                        if (t.isGenerated) {
                          onSwitchTopic(t.id);
                        } else {
                          onGenerateTopic(t.id);
                        }
                      }}
                      className={cn(
                        "flex w-full items-start gap-2.5 px-4 py-2.5 text-left transition-colors",
                        isCurrent ? "bg-muted/40 cursor-default" : "hover:bg-muted/50",
                      )}
                    >
                      <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                        {isCurrent ? (
                          <Check className="h-4 w-4 text-brand-pink" />
                        ) : (
                          <span className="h-3 w-3 rounded-full border border-border" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-1.5">
                          <span className="break-words text-sm font-medium leading-snug text-foreground">
                            {t.title}
                          </span>
                          {t.isFavorite && (
                            <Star className="mt-0.5 h-3 w-3 shrink-0 fill-brand-orange text-brand-orange" />
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-ink-soft">
                          {t.isGenerated
                            ? `${t.source} · ${t.versionCount} version${t.versionCount === 1 ? "" : "s"}`
                            : t.source}
                        </div>
                      </div>
                      {!t.isGenerated && t.cost && (
                        <span className="ml-2 shrink-0 self-center text-xs text-ink-soft">
                          {t.cost}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
        )}
        {subtitleParts.length > 0 && (
          <p className="mt-1 text-xs text-ink-soft">{subtitleParts.join(" · ")}</p>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <Button
          size="sm"
          variant="ghost"
          onClick={onEmailReport}
          className="text-xs text-ink-soft hover:text-foreground"
          title="Email me this report"
        >
          <Mail className="h-3.5 w-3.5" />
          Email
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onRunAgain}
          className="text-xs"
          title="Run new research"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          New research
        </Button>
      </div>
    </div>
  );
}
