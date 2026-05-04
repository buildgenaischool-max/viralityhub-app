import { Copy } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  icon?: string;
  label: string;
  meta?: string;
  onCopy: () => void;
  className?: string;
  children: React.ReactNode;
};

export function ContentCard({ label, meta, onCopy, className, children }: Props) {
  return (
    <Card className={cn("border border-border bg-surface", className)}>
      <div className="flex items-center justify-between gap-3 px-4 pt-4">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-foreground">{label}</span>
          {meta && <span className="text-[11px] text-ink-soft">{meta}</span>}
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={onCopy}
          className="h-7 px-2 text-xs text-ink-soft hover:text-foreground"
        >
          <Copy className="h-3 w-3" />
          Copy
        </Button>
      </div>
      <div className="p-4">{children}</div>
    </Card>
  );
}
