import { Lightbulb, FlaskConical } from "lucide-react";
import type { ScriptNotes } from "@/data/today";

type Props = {
  notes: ScriptNotes | null;
};

export function NotesCard({ notes }: Props) {
  if (!notes || (notes.whyThisWorks.length === 0 && notes.whatToTest.length === 0)) {
    return (
      <p className="text-sm text-ink-soft">
        Notes are generated for new versions. This version was created before the
        notes feature was enabled.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {notes.whyThisWorks.length > 0 && (
        <Section
          icon={<Lightbulb className="h-4 w-4 text-brand-orange" />}
          label="Why this works"
          items={notes.whyThisWorks}
          accent="text-brand-orange"
        />
      )}
      {notes.whatToTest.length > 0 && (
        <Section
          icon={<FlaskConical className="h-4 w-4 text-brand-purple" />}
          label="What to test"
          items={notes.whatToTest}
          accent="text-brand-purple"
        />
      )}
    </div>
  );
}

function Section({
  icon,
  label,
  items,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  items: string[];
  accent: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        {icon}
        <h4 className={`text-xs font-semibold uppercase tracking-wider ${accent}`}>
          {label}
        </h4>
      </div>
      <ul className="space-y-1.5 pl-1 text-sm leading-relaxed text-foreground/90">
        {items.map((line, i) => (
          <li key={i} className="flex gap-2">
            <span className="select-none text-ink-soft">·</span>
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
