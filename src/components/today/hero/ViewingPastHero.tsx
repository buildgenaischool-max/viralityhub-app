import { ArrowLeft, History, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { HistoryEntry } from "@/data/today";

type Props = {
  entry: HistoryEntry;
  onBack: () => void;
};

export function ViewingPastHero({ entry, onBack }: Props) {
  return (
    <Card className="border border-brand-purple/30 bg-brand-purple/5 p-5 shadow-soft">
      <Button
        size="sm"
        variant="ghost"
        onClick={onBack}
        className="mb-3 -ml-2 text-foreground hover:bg-brand-purple/10"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to today
      </Button>
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-brand-purple">
        <History className="h-3 w-3" />
        History · {entry.fullDate}
      </div>
      <h2 className="mt-1 text-xl font-bold tracking-tight text-foreground">
        Topic: {entry.topic}
      </h2>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-soft">
        <span>Ran {entry.date}, 9:14 AM</span>
        <span>·</span>
        <span>{entry.versions} versions</span>
        <span>·</span>
        <span className="inline-flex items-center gap-1">
          <Star className="h-3 w-3 fill-brand-orange text-brand-orange" />
          V2 favorited
        </span>
      </div>
    </Card>
  );
}
