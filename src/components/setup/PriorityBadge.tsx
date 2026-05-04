import { cn } from "@/lib/utils";

type Variant = "required" | "recommended" | "optional";

const STYLES: Record<Variant, { label: string; className: string }> = {
  required: {
    label: "REQUIRED",
    className:
      "bg-destructive/10 text-destructive border border-destructive/30",
  },
  recommended: {
    label: "RECOMMENDED",
    className:
      "bg-brand-orange/15 text-brand-orange border border-brand-orange/30",
  },
  optional: {
    label: "OPTIONAL",
    className: "bg-muted text-ink-soft border border-border",
  },
};

export function PriorityBadge({
  variant,
  className,
}: {
  variant: Variant;
  className?: string;
}) {
  const s = STYLES[variant];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        s.className,
        className,
      )}
    >
      {variant === "required" && <span className="mr-1">⚠</span>}
      {variant === "recommended" && <span className="mr-1">💎</span>}
      {s.label}
    </span>
  );
}
