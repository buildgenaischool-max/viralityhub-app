import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  values: string[];
  onChange: (next: string[]) => void;
};

export function PastScriptsSection({ values, onChange }: Props) {
  const rows = values.length === 0 ? [""] : values;

  const updateAt = (i: number, body: string) => {
    const next = [...rows];
    next[i] = body;
    onChange(next);
  };

  const removeAt = (i: number) => {
    if (rows.length === 1) {
      onChange([""]);
      return;
    }
    onChange(rows.filter((_, idx) => idx !== i));
  };

  const add = () => onChange([...rows, ""]);

  return (
    <div className="space-y-3">
      {rows.map((value, i) => (
        <div key={i} className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-soft">
              Script {i + 1}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`Remove script ${i + 1}`}
              onClick={() => removeAt(i)}
              className="h-7 px-2 text-ink-soft hover:text-destructive"
            >
              <X className="h-3.5 w-3.5" />
              Remove
            </Button>
          </div>
          <Textarea
            rows={6}
            value={value}
            placeholder="Paste a past reel script or caption…"
            onChange={(e) => updateAt(i, e.target.value)}
          />
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={add}
        className="gap-1.5"
      >
        <Plus className="h-3.5 w-3.5" />
        Add another script
      </Button>
    </div>
  );
}
