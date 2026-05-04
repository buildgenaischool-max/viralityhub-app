import { Check, Loader2, Lightbulb, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PIPELINE_STEP_LABELS, type PipelineStepRow } from "@/data/today";
import { cn } from "@/lib/utils";

type Props = {
  elapsedSeconds: number;
  steps: PipelineStepRow[];
};

function fmtElapsed(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}m ${sec.toString().padStart(2, "0")}s`;
}

// User-facing labels for each substep — phrased in the user's voice, not
// the technical key. Keyed by step+substep because `llm`/`persist` appear
// in multiple steps and mean different things. Keys must match the substep
// `label` written by the workflow scripts in `.claude/skills/*/workflow/run.py`.
const FRIENDLY_BY_STEP: Record<string, Record<string, string>> = {
  research: {
    instagram: "Scanning Instagram reels",
    reddit: "Searching Reddit posts & comments",
    twitter: "Searching Twitter trends",
  },
  rank: {
    keywords: "Extracting trending keywords",
    llm: "Asking AI to rank topics",
    persist: "Saving topic picks",
  },
  script: {
    context: "Loading your style & past scripts",
    llm: "Writing your reel script",
    persist: "Saving script, hooks & b-roll",
  },
};

const FRIENDLY_STEP: Record<string, string> = {
  research: "Researching today's competitors",
  rank: "Analyzing topics & angles",
  script: "Writing your reel script",
  finalize: "Wrapping up",
};

function friendlyLabel(stepKey: string, subLabel: string): string {
  return FRIENDLY_BY_STEP[stepKey]?.[subLabel] ?? FRIENDLY_STEP[stepKey] ?? subLabel;
}

// Workers write `meta` in two shapes:
//   - "done (key=value, key=value, ...)"  — analyze + script steps
//   - "<N> items"  — already friendly (research substeps go through the object path)
// Pull out the *user-meaningful* numbers and drop UUIDs/internal IDs.
function parseMetaPairs(meta: string): Record<string, string> {
  const m = meta.match(/^done\s*\(([^)]*)\)/i);
  if (!m) return {};
  const out: Record<string, string> = {};
  for (const pair of m[1].split(",")) {
    const eq = pair.indexOf("=");
    if (eq === -1) continue;
    out[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
  }
  return out;
}

function friendlyMeta(stepKey: string, subLabel: string, raw: string): string {
  if (!raw) return "";
  // pending / failed strings should pass through; only rewrite the success line.
  if (!/^done/i.test(raw)) return raw;
  const p = parseMetaPairs(raw);

  if (stepKey === "rank") {
    if (subLabel === "keywords") {
      const m = raw.match(/done\s*\((\d+)\)/);
      const n = m ? Number(m[1]) : 0;
      return n ? `${n} keyword${n === 1 ? "" : "s"} found` : "ready";
    }
    if (subLabel === "llm") {
      const m = raw.match(/(\d+)\s+picks?/i);
      const n = m ? Number(m[1]) : 0;
      return n ? `${n} angle${n === 1 ? "" : "s"} ranked` : "ranked";
    }
    if (subLabel === "persist") {
      return p.topics ? `${p.topics} topic angles saved` : "saved";
    }
  }

  if (stepKey === "script") {
    if (subLabel === "context") {
      const angleLabel =
        p.angle === "winning"
          ? "winning topic"
          : p.angle?.startsWith("alt_")
            ? `alternate angle ${p.angle.replace("alt_", "")}`
            : "selected topic";
      const bits = [`using ${angleLabel}`];
      if (p.signals && p.signals !== "0") bits.push(`${p.signals} top signals`);
      if (p.past_scripts && p.past_scripts !== "0") {
        bits.push(`${p.past_scripts} past script${p.past_scripts === "1" ? "" : "s"}`);
      }
      return bits.join(" · ");
    }
    if (subLabel === "llm") {
      const hooks = p.hooks ?? "0";
      const words = p.body_words ?? "0";
      return `${hooks} hooks · ~${words} words`;
    }
    if (subLabel === "persist") {
      const hooks = p.hooks ?? "0";
      const broll = p.broll ?? "0";
      return `${hooks} hooks + ${broll} b-roll cue${broll === "1" ? "" : "s"}`;
    }
  }

  return raw;
}

// After this much elapsed time with no step actively running and the run not
// yet 100% complete, surface a "looks stuck" hint. The pipeline is a single
// long-running server fn; if its connection dies between steps the run can
// orphan with status `researching`/`scripting` forever — the user needs an
// affordance to recover.
const STALL_AFTER_SECONDS = 10 * 60;

export function RunningHero({ elapsedSeconds, steps }: Props) {
  // Skip "finalize" — it's an internal flag, not a user-visible step.
  const visibleSteps = steps.filter((s) => s.step !== "finalize");

  // Progress: weight each substep equally; running counts as half.
  const { pct, currentLabel, hasRunningStep } = (() => {
    let total = 0;
    let done = 0;
    let current: string | null = null;
    let runningSeen = false;
    for (const step of visibleSteps) {
      if (step.status === "running") runningSeen = true;
      const subs = step.substeps;
      if (subs.length === 0) {
        total += 1;
        if (step.status === "done") done += 1;
        else if (step.status === "running") {
          done += 0.5;
          if (!current) current = FRIENDLY_STEP[step.step] ?? step.step;
        } else if (step.status === "failed") done += 1;
      } else {
        for (const s of subs) {
          total += 1;
          if (s.status === "done" || s.status === "failed" || s.status === "skipped") {
            done += 1;
          } else if (s.status === "running") {
            done += 0.5;
            if (!current) current = friendlyLabel(step.step, s.label);
          }
        }
      }
    }
    const pct = total === 0 ? 0 : Math.min(100, Math.round((done / total) * 100));

    // Pick a fallback label when nothing is actively running. Order matters:
    // 100% complete → finalizing; 0% → not started; otherwise → name the next
    // pending step so the user sees what's coming, not a generic "loading".
    if (!current) {
      if (pct >= 100) {
        current = "Wrapping up — finalizing your script";
      } else if (pct === 0) {
        current = "Getting started…";
      } else {
        const next = visibleSteps.find((s) => s.status === "pending");
        current = next ? `Up next: ${FRIENDLY_STEP[next.step] ?? next.step}` : "Working…";
      }
    }
    return { pct, currentLabel: current, hasRunningStep: runningSeen };
  })();

  // Stall warning: long elapsed, nothing running, not yet at 100%.
  const looksStalled =
    elapsedSeconds > STALL_AFTER_SECONDS && !hasRunningStep && pct < 100;
  const allDone = pct >= 100;

  const heading = allDone
    ? "Finishing up today's run"
    : looksStalled
      ? "Pipeline looks stalled"
      : "Running today's research…";
  const headingIcon = allDone ? "✅" : looksStalled ? "⚠️" : "⏳";

  return (
    <Card className="border border-border bg-surface p-6 shadow-soft">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight text-foreground">
          {headingIcon} {heading}
        </h2>
        <span className="rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-xs font-semibold text-foreground">
          {fmtElapsed(elapsedSeconds)} {allDone ? "total" : "elapsed"}
        </span>
      </div>

      {/* User-facing progress bar */}
      <div className="mb-5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-foreground">
            {hasRunningStep ? (
              <Loader2 className="h-3 w-3 animate-spin text-brand-pink" />
            ) : looksStalled ? (
              <AlertTriangle className="h-3 w-3 text-destructive" />
            ) : (
              <Check className="h-3 w-3 text-emerald-600" />
            )}
            {currentLabel}
          </span>
          <span className="font-mono font-semibold text-ink-soft">{pct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full gradient-brand transition-[width] duration-500 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        {looksStalled && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            <p className="text-foreground">
              <span className="font-semibold">This is taking longer than usual.</span> The pipeline
              may have lost connection to the server between steps. Try refreshing the page — if
              progress hasn't moved, hit{" "}
              <span className="font-semibold">"Run again"</span> from the run menu to restart.
            </p>
          </div>
        )}
      </div>

      <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-ink-soft">
        Pipeline status
      </p>

      <div className="space-y-3">
        {visibleSteps.map((step) => {
          const Icon =
            step.status === "done"
              ? Check
              : step.status === "running"
                ? Loader2
                : step.status === "failed"
                  ? AlertTriangle
                  : null;
          const isWaiting = step.status === "pending" || step.status === "skipped";
          return (
            <div
              key={step.step}
              className={cn(
                "rounded-xl border p-3 transition-colors",
                step.status === "done"
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : step.status === "running"
                    ? "border-brand-pink/30 bg-brand-pink/5"
                    : step.status === "failed"
                      ? "border-destructive/40 bg-destructive/5"
                      : "border-border bg-muted/30",
              )}
            >
              <div className="flex items-center gap-2 text-sm">
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                    step.status === "done"
                      ? "bg-emerald-500 text-white"
                      : step.status === "running"
                        ? "gradient-brand text-white"
                        : step.status === "failed"
                          ? "bg-destructive text-white"
                          : "bg-muted text-ink-soft",
                  )}
                >
                  {Icon ? (
                    <Icon className={cn("h-3 w-3", step.status === "running" && "animate-spin")} />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  )}
                </span>
                <span
                  className={cn(
                    "font-bold tracking-wide",
                    isWaiting ? "text-ink-soft" : "text-foreground",
                  )}
                >
                  {PIPELINE_STEP_LABELS[step.step] ?? step.step.toUpperCase()}
                </span>
                {isWaiting && <span className="text-xs text-ink-soft">(waiting)</span>}
              </div>
              {step.substeps.length > 0 && !isWaiting && (
                <ul className="mt-2 space-y-1 pl-7 text-xs">
                  {step.substeps.map((s) => (
                    <li key={s.label} className="flex items-center gap-2 text-ink-soft">
                      {s.status === "done" ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : s.status === "running" ? (
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-pink opacity-75" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-pink" />
                        </span>
                      ) : s.status === "failed" ? (
                        <AlertTriangle className="h-3 w-3 text-destructive" />
                      ) : s.status === "skipped" ? (
                        <span className="h-2 w-2 rounded-full border border-border bg-muted" />
                      ) : (
                        <span className="h-2 w-2 rounded-full border border-border" />
                      )}
                      <span
                        className={cn(
                          "font-semibold",
                          s.status === "skipped" ? "text-ink-soft" : "text-foreground",
                        )}
                      >
                        {friendlyLabel(step.step, s.label)}
                      </span>
                      {(() => {
                        const m = friendlyMeta(step.step, s.label, s.meta ?? "");
                        return m ? <span>— {m}</span> : null;
                      })()}
                    </li>
                  ))}
                </ul>
              )}
              {step.errorMessage && (
                <p className="mt-2 pl-7 text-xs text-destructive">
                  {step.errorMessage.split("\n")[0]}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-xl border border-border bg-muted/40 p-3 text-xs">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
        <p className="text-foreground">
          <span className="font-semibold">Pro tip:</span> while you wait, browse past runs below —
          they're saved on your account.
        </p>
      </div>
    </Card>
  );
}
