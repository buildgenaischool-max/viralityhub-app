import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { WORKFLOW_STAGES } from "@/data/workflow";
import { StageCard } from "./StageCard";
import { cn } from "@/lib/utils";

const STEP_DURATION_MS = 1600;
const LOOP_PAUSE_MS = 1800;

export function WorkflowDiagram() {
  const total = WORKFLOW_STAGES.length;
  const [currentStep, setCurrentStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced || !playing) return;
    if (currentStep >= total) {
      const t = setTimeout(() => setCurrentStep(0), LOOP_PAUSE_MS);
      return () => clearTimeout(t);
    }
    const t = setTimeout(
      () => setCurrentStep((s) => s + 1),
      STEP_DURATION_MS,
    );
    return () => clearTimeout(t);
  }, [currentStep, playing, reduced, total]);

  const effectiveStep = reduced ? total : currentStep;

  const getStatus = (i: number): "waiting" | "running" | "done" => {
    if (i < effectiveStep) return "done";
    if (i === effectiveStep) return "running";
    return "waiting";
  };

  return (
    <div>
      {/* Controls */}
      <div className="mb-10 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold shadow-soft transition-transform hover:scale-[1.03]"
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? (
            <>
              <Pause className="h-4 w-4" /> Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> Play
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setCurrentStep(0);
            setPlaying(true);
          }}
          className="inline-flex items-center gap-2 rounded-full gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-soft transition-transform hover:scale-[1.03]"
        >
          <RotateCcw className="h-4 w-4" /> Replay
        </button>
        <span className="rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-xs font-semibold">
          {Math.min(effectiveStep, total)} / {total}
        </span>
      </div>

      {/* Diagram — zigzag with center spine */}
      <div className="relative mx-auto max-w-[1100px]">
        {/* Center spine (desktop only) */}
        <div className="pointer-events-none absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-border to-transparent md:block" />
        {/* Animated brand-fill spine */}
        <div
          className="pointer-events-none absolute left-1/2 top-0 hidden w-[3px] -translate-x-1/2 rounded-full transition-[height] duration-700 ease-out md:block"
          style={{
            height: `${Math.min((effectiveStep / total) * 100, 100)}%`,
            backgroundImage: "var(--gradient-brand)",
            boxShadow: "0 0 24px oklch(0.69 0.21 5 / 0.45)",
          }}
        />

        <ol className="space-y-8 md:space-y-10">
          {WORKFLOW_STAGES.map((stage, i) => {
            const side = i % 2 === 0 ? "left" : "right";
            const status = getStatus(i);
            return (
              <li
                key={stage.id}
                className={cn(
                  "relative grid grid-cols-1 items-center gap-4 md:grid-cols-2 md:gap-12",
                )}
              >
                {/* Spine node (desktop) */}
                <span
                  className={cn(
                    "pointer-events-none absolute left-1/2 top-6 z-10 hidden h-4 w-4 -translate-x-1/2 rounded-full border-2 transition-all duration-500 md:block",
                    status === "done" &&
                      "border-emerald-500 bg-emerald-500",
                    status === "running" &&
                      "border-brand-pink bg-white animate-pulse-glow",
                    status === "waiting" && "border-border bg-surface",
                  )}
                />

                {side === "left" ? (
                  <>
                    <div className="md:pr-6">
                      <StageCard stage={stage} status={status} side="left" />
                    </div>
                    <div className="hidden md:block" />
                  </>
                ) : (
                  <>
                    <div className="hidden md:block" />
                    <div className="md:pl-6">
                      <StageCard stage={stage} status={status} side="right" />
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {reduced && (
        <p className="mt-8 text-center text-xs text-ink-soft">
          Reduced-motion mode: animation disabled.
        </p>
      )}
    </div>
  );
}
