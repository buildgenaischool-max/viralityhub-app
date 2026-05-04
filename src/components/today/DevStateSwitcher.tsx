import { FlaskConical } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PageState } from "@/data/today";

const STATES: { value: PageState; label: string }[] = [
  { value: "ready", label: "Ready (default)" },
  { value: "empty", label: "Empty (first-time)" },
  { value: "running", label: "Running" },
  { value: "viewing_past", label: "Viewing past run" },
  { value: "failed", label: "Failed run" },
  { value: "no_history", label: "No history yet" },
];

type Props = {
  value: PageState;
  onChange: (v: PageState) => void;
};

export function DevStateSwitcher({ value, onChange }: Props) {
  return (
    <div className="fixed right-4 top-20 z-40 flex items-center gap-2 rounded-full border border-dashed border-brand-purple/40 bg-surface/95 px-3 py-1.5 shadow-soft backdrop-blur">
      <span className="inline-flex items-center gap-1 rounded-full bg-brand-purple/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-purple">
        <FlaskConical className="h-3 w-3" />
        DEV
      </span>
      <Select value={value} onValueChange={(v) => onChange(v as PageState)}>
        <SelectTrigger className="h-7 w-[180px] border-0 bg-transparent text-xs font-semibold focus:ring-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATES.map((s) => (
            <SelectItem key={s.value} value={s.value} className="text-xs">
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
