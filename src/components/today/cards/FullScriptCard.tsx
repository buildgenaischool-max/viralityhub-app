import type { ScriptBeat } from "@/data/today";

type Props = {
  body: string;
  meta: string;
  beats?: ScriptBeat[] | null;
};

export function FullScriptCard({ body, beats }: Props) {
  // Prefer rich beats when available; fall back to flat body for legacy versions.
  if (beats && beats.length > 0) {
    return (
      <div className="max-w-prose space-y-4">
        {beats.map((b, i) => (
          <div key={i} className="space-y-1">
            <div className="flex flex-wrap items-baseline gap-2 text-[11px] uppercase tracking-wider text-ink-soft">
              {b.time && (
                <span className="font-mono font-medium text-foreground/80">
                  {b.time}
                </span>
              )}
              {b.time && b.direction && <span>·</span>}
              {b.direction && <span>{b.direction}</span>}
            </div>
            <p className="font-serif text-[14px] leading-7 text-foreground/90">
              {b.line}
            </p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <p className="max-w-prose font-serif text-[14px] leading-7 text-foreground/90">
      {body}
    </p>
  );
}
