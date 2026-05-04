import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

// Inline-input list (one input per row, used for IG creator URLs)
export function InputList({
  values,
  onChange,
  placeholder,
  addLabel = "Add",
  errors,
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  /** Optional per-row error message; null/undefined means no error for that row. */
  errors?: (string | null | undefined)[];
}) {
  return (
    <div className="space-y-2">
      {values.map((v, i) => {
        const err = errors?.[i] ?? null;
        return (
          <div key={i} className="space-y-1">
            <div className="flex items-center gap-2">
              <Input
                value={v}
                placeholder={placeholder}
                aria-invalid={err ? true : undefined}
                className={err ? "border-destructive focus-visible:ring-destructive" : undefined}
                onChange={(e) => {
                  const next = [...values];
                  next[i] = e.target.value;
                  onChange(next);
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove"
                onClick={() => onChange(values.filter((_, idx) => idx !== i))}
                className="shrink-0 text-ink-soft hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {err && (
              <p className="text-xs font-medium text-destructive">{err}</p>
            )}
          </div>
        );
      })}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange([...values, ""])}
        className="gap-1.5"
      >
        <Plus className="h-3.5 w-3.5" />
        {addLabel}
      </Button>
    </div>
  );
}

// Pill-style list (one input + add, displays existing as removable pills)
export function PillList({
  values,
  onChange,
  placeholder,
  addLabel = "Add",
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  addLabel?: string;
}) {
  return <PillListInner values={values} onChange={onChange} placeholder={placeholder} addLabel={addLabel} />;
}

function PillListInner({
  values,
  onChange,
  placeholder,
  addLabel,
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  addLabel: string;
}) {
  const [input, setInput] = useState("");

  const commit = () => {
    const v = input.trim();
    if (!v) return;
    if (values.includes(v)) {
      setInput("");
      return;
    }
    onChange([...values, v]);
    setInput("");
  };

  return (
    <div className="space-y-2">
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {values.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 rounded-full border border-brand-pink/30 bg-brand-pink/5 px-2.5 py-1 text-xs font-medium text-foreground"
            >
              {v}
              <button
                type="button"
                onClick={() => onChange(values.filter((x) => x !== v))}
                className="rounded-full p-0.5 text-ink-soft hover:bg-destructive/10 hover:text-destructive"
                aria-label={`Remove ${v}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        <Input
          value={input}
          placeholder={placeholder}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commit();
            }
          }}
        />
        <Button type="button" variant="outline" size="sm" onClick={commit} className="gap-1.5 shrink-0">
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </Button>
      </div>
    </div>
  );
}
