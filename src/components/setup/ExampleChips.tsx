import { Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  examples: string[];
  onPick: (val: string) => void;
  className?: string;
};

export function ExampleChips({ examples, onPick, className }: Props) {
  if (examples.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {examples.map((ex) => (
        <button
          key={ex}
          type="button"
          onClick={() => onPick(ex)}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-xs text-ink-soft transition-colors hover:border-brand-pink/40 hover:bg-brand-pink/5 hover:text-foreground"
        >
          <Lightbulb className="h-3 w-3 text-brand-orange" />
          <span>{ex}</span>
        </button>
      ))}
    </div>
  );
}
