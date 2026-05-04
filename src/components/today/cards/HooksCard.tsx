import { Star } from "lucide-react";
import { HOOK_TYPE_LABEL, type Hook } from "@/data/today";
import { cn } from "@/lib/utils";

type Props = {
  hooks: Hook[];
};

const BORDER_COLOR: Record<Hook["type"], string> = {
  Question: "border-l-brand-pink",
  Statement: "border-l-brand-purple",
  Curiosity: "border-l-brand-orange",
  Result: "border-l-emerald-500",
};

export function HooksCard({ hooks }: Props) {
  return (
    <ul className="space-y-4">
      {hooks.map((h, i) => {
        const isRecommended = h.recommended === true;
        return (
          <li
            key={i}
            className={cn(
              "border-l-2 pl-3",
              BORDER_COLOR[h.type],
              isRecommended && "rounded-r-md bg-brand-orange/5",
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm leading-relaxed text-foreground/90">{h.text}</p>
              <div className="flex shrink-0 items-center gap-2">
                {isRecommended && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-orange/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-orange">
                    <Star className="h-3 w-3 fill-brand-orange text-brand-orange" />
                    Recommended
                  </span>
                )}
                <span
                  className={cn(
                    "text-[10px] font-medium uppercase tracking-wider",
                    HOOK_TYPE_LABEL[h.type],
                  )}
                >
                  {h.type}
                </span>
              </div>
            </div>

            {(h.translationCue || h.patternNote || h.wordCount) && (
              <div className="mt-1.5 space-y-0.5 text-[11px] text-ink-soft">
                {h.translationCue && (
                  <p className="italic">"{h.translationCue}"</p>
                )}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  {h.wordCount ? <span>{h.wordCount} words</span> : null}
                  {h.wordCount && h.patternNote ? <span>·</span> : null}
                  {h.patternNote ? <span>{h.patternNote}</span> : null}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
