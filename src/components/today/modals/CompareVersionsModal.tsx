import { useState } from "react";
import { Star, Download } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Version } from "@/data/today";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  versions: Version[];
  initialLeftId?: string;
  initialRightId?: string;
  onSetFavorite: (id: string) => void;
};

export function CompareVersionsModal({
  open,
  onOpenChange,
  versions,
  initialLeftId,
  initialRightId,
  onSetFavorite,
}: Props) {
  const [leftId, setLeftId] = useState(initialLeftId ?? versions[0]?.id);
  const [rightId, setRightId] = useState(initialRightId ?? versions[1]?.id ?? versions[0]?.id);

  const left = versions.find((v) => v.id === leftId) ?? versions[0];
  const right = versions.find((v) => v.id === rightId) ?? versions[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Compare versions</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 md:grid-cols-2">
          <Column version={left} allVersions={versions} onChange={setLeftId} label="Left" />
          <Column
            version={right}
            allVersions={versions}
            onChange={setRightId}
            label="Right"
            tinted
          />
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            variant="outline"
            onClick={() => {
              console.log({ action: "export_both", left: left.id, right: right.id });
              toast.success("Both versions exported");
            }}
          >
            <Download className="h-4 w-4" />
            Export both
          </Button>
          <Button
            className="gradient-brand text-white hover:opacity-90"
            onClick={() => {
              onSetFavorite(right.id);
              toast.success(`${right.label} set as favorite`);
            }}
          >
            <Star className="h-4 w-4" />
            Set {right.label} as favorite
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Column({
  version,
  allVersions,
  onChange,
  label,
  tinted,
}: {
  version: Version;
  allVersions: Version[];
  onChange: (id: string) => void;
  label: string;
  tinted?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border p-4",
        tinted ? "bg-brand-pink/5" : "bg-surface",
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
          {label}
        </span>
        <Select value={version.id} onValueChange={onChange}>
          <SelectTrigger className="h-7 w-44 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {allVersions.map((v, i) => (
              <SelectItem key={v.id} value={v.id} className="text-xs">
                V{i + 1} · {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Section title={`Hooks (${version.hooks.length})`}>
        <ol className="space-y-1.5 pl-5 text-xs">
          {version.hooks.map((h, i) => (
            <li key={i} className="list-decimal text-foreground">
              <span className="font-semibold text-ink-soft">[{h.type}]</span> {h.text}
            </li>
          ))}
        </ol>
      </Section>

      <Section title={`Full Script · ${version.bodyMeta}`}>
        <p className="text-xs leading-relaxed text-foreground">{version.bodyScript}</p>
      </Section>

      <Section title="B-Roll">
        <ul className="space-y-1 text-xs">
          {version.bRollNotes.map((n, i) => (
            <li key={i} className="text-foreground">
              • {n}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Caption">
        <p className="text-xs text-foreground">{version.caption}</p>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-3 border-t border-border pt-3">
      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-foreground">
        {title}
      </p>
      {children}
    </div>
  );
}
