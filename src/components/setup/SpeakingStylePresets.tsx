import { Check } from "lucide-react";
import { SPEAKING_STYLE_PRESETS, type SpeakingStyleKey } from "@/data/setup";
import { cn } from "@/lib/utils";

type Props = {
  selected: SpeakingStyleKey | "";
  onSelect: (key: SpeakingStyleKey, text: string) => void;
};

export function SpeakingStylePresets({ selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {SPEAKING_STYLE_PRESETS.map((p) => {
        const active = selected === p.key;
        return (
          <button
            key={p.key}
            type="button"
            onClick={() => onSelect(p.key, p.text)}
            className={cn(
              "group relative flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition-all",
              active
                ? "border-brand-pink bg-brand-pink/5 shadow-soft"
                : "border-border bg-surface hover:border-brand-pink/40 hover:bg-muted/40",
            )}
          >
            {active && (
              <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full gradient-brand text-white shadow-soft">
                <Check className="h-3 w-3" />
              </span>
            )}
            <span className="text-2xl leading-none">{p.emoji}</span>
            <span className="text-sm font-bold text-foreground">{p.title}</span>
            <span className="text-xs text-ink-soft">{p.description}</span>
          </button>
        );
      })}
    </div>
  );
}
