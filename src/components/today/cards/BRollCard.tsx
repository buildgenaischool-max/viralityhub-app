import type { BrollPlan } from "@/data/today";

type Props = {
  notes: string[]; // legacy flat fallback
  plan?: BrollPlan | null;
};

export function BRollCard({ notes, plan }: Props) {
  // Rich plan path (new versions).
  if (plan && plan.shots.length > 0) {
    return (
      <div className="space-y-5">
        {plan.pacing && (
          <div className="rounded-md border border-border bg-muted/30 px-3 py-2 text-xs text-foreground/80">
            <span className="mr-1.5 font-semibold uppercase tracking-wider text-ink-soft">
              Pacing
            </span>
            {plan.pacing}
          </div>
        )}

        <ul className="space-y-3.5">
          {plan.shots.map((s, i) => (
            <li
              key={i}
              className="rounded-md border border-border/60 bg-surface px-3 py-2.5"
            >
              <div className="mb-1.5 flex flex-wrap items-baseline gap-2 text-[11px] uppercase tracking-wider">
                {s.time && (
                  <span className="font-mono font-medium text-foreground/80">
                    {s.time}
                  </span>
                )}
                {s.time && s.label && <span className="text-ink-soft">·</span>}
                {s.label && (
                  <span className="font-semibold text-brand-purple">
                    {s.label}
                  </span>
                )}
              </div>

              <dl className="space-y-1 text-sm">
                <Row label="Visual" value={s.visual} />
                {s.overlay && <Row label="Overlay" value={s.overlay} />}
                {s.sfx && <Row label="SFX" value={s.sfx} />}
                {s.mood && <Row label="Mood" value={s.mood} />}
              </dl>
            </li>
          ))}
        </ul>

        {plan.optional.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
              Optional B-roll to capture
            </p>
            <ul className="space-y-1 text-sm text-foreground/85">
              {plan.optional.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-ink-soft">·</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // Legacy flat fallback (older versions before rich pipeline).
  return (
    <ul className="space-y-2.5">
      {notes.map((line, i) => {
        const match = line.match(/^([\d:–\-\s]+?)\s*—\s*(.+)$/);
        const time = match?.[1]?.trim() ?? "";
        const text = match?.[2] ?? line;
        return (
          <li key={i} className="flex items-start gap-3 text-sm">
            <span className="w-20 shrink-0 font-mono text-xs text-ink-soft">{time}</span>
            <span className="text-foreground/90">{text}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-16 shrink-0 text-[11px] font-medium uppercase tracking-wider text-ink-soft">
        {label}
      </dt>
      <dd className="text-foreground/90">{value}</dd>
    </div>
  );
}
