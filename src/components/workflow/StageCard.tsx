import { Check, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { WorkflowStage } from "@/data/workflow";

type Status = "waiting" | "running" | "done";

type Props = {
  stage: WorkflowStage;
  status: Status;
  side: "left" | "right";
};

export function StageCard({ stage, status, side }: Props) {
  const Icon = stage.icon;

  return (
    <div
      className={cn(
        "transition-all duration-700",
        status === "waiting" ? "opacity-40" : "opacity-100",
        status === "running" && "animate-rise",
      )}
    >
      <Card
        className={cn(
          "border bg-surface p-5 shadow-soft transition-all duration-500",
          status === "running" &&
            "border-brand-pink/40 shadow-glow ring-2 ring-brand-pink/20",
          status === "done" && "border-emerald-500/30",
          status === "waiting" && "border-border",
        )}
      >
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
              status === "done" && "bg-emerald-500 text-white",
              status === "running" && "gradient-brand text-white animate-pulse-glow",
              status === "waiting" && "bg-muted text-ink-soft",
            )}
          >
            {status === "done" ? (
              <Check className="h-5 w-5" />
            ) : status === "running" ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Icon className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                Step {stage.number.toString().padStart(2, "0")}
              </span>
              {status === "running" && (
                <span className="rounded-full bg-brand-pink/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-pink">
                  running
                </span>
              )}
              {status === "done" && (
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                  done
                </span>
              )}
            </div>
            <h3 className="mt-0.5 text-base font-bold tracking-tight text-foreground">
              {stage.title}
            </h3>
            <p className="mt-1 text-sm text-ink-soft">{stage.description}</p>
          </div>
        </div>

        {status !== "waiting" && (
          <ul className="mt-4 space-y-1.5 border-t border-border/60 pt-3 text-xs">
            {stage.substeps.map((s, i) => {
              const subDone = status === "done" || (status === "running" && i === 0);
              return (
                <li
                  key={s}
                  className={cn(
                    "flex items-center gap-2 transition-all",
                    status === "running" && "animate-rise",
                  )}
                  style={
                    status === "running"
                      ? { animationDelay: `${i * 180}ms`, animationFillMode: "both" }
                      : undefined
                  }
                >
                  {subDone ? (
                    <Check className="h-3 w-3 shrink-0 text-emerald-600" />
                  ) : status === "running" ? (
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-pink opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-pink" />
                    </span>
                  ) : (
                    <span className="h-2 w-2 shrink-0 rounded-full border border-border" />
                  )}
                  <span
                    className={cn(
                      "font-medium",
                      subDone ? "text-foreground" : "text-ink-soft",
                    )}
                  >
                    {s}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <div
        className={cn(
          "mt-1 hidden text-[10px] font-mono uppercase tracking-wider text-ink-soft md:block",
          side === "left" ? "text-right pr-2" : "text-left pl-2",
        )}
      >
        {side === "left" ? "← stage" : "stage →"}
      </div>
    </div>
  );
}
