// Shared types + UI constants for the Daily Dashboard (`/today`).
// Live data is sourced from server fns in `@/rpc/today.functions.ts` via
// `@/data/runs.ts` query hooks. Anything mock used to live here — it doesn't
// anymore.

import type {
  Hook,
  HookType,
  Version,
  Topic,
  HistoryEntry,
  TopicChartRow,
  SignalRow,
  PipelineStepRow,
  TodayRun,
  ScriptBeat,
  BrollShot,
  BrollPlan,
  ScriptNotes,
} from "@/rpc/today.functions";

export type {
  Hook,
  HookType,
  Version,
  Topic,
  HistoryEntry,
  TopicChartRow,
  SignalRow,
  PipelineStepRow,
  TodayRun,
  ScriptBeat,
  BrollShot,
  BrollPlan,
  ScriptNotes,
};

export type PageState = "empty" | "running" | "ready" | "viewing_past" | "failed" | "no_history";

/** UI-only metadata for the version dropdown in ReadyHero. Maps a Topic to
 *  the lighter shape the dropdown needs. */
export type TodayTopic = {
  id: string;
  title: string;
  source: string;
  isGenerated: boolean;
  versionCount: number;
  isFavorite: boolean;
  cost?: string;
  versions: Version[];
};

export type PipelineStep = {
  key: "research" | "rank" | "script" | "finalize";
  label: string;
  status: "done" | "running" | "waiting" | "failed";
  substeps?: { label: string; status: string; meta?: string }[];
};

export const HOOK_TYPE_TINT: Record<HookType, string> = {
  Question: "bg-brand-pink/8 border-brand-pink/20",
  Statement: "bg-brand-purple/8 border-brand-purple/20",
  Curiosity: "bg-brand-orange/8 border-brand-orange/20",
  Result: "bg-emerald-500/8 border-emerald-500/20",
};

export const HOOK_TYPE_LABEL: Record<HookType, string> = {
  Question: "text-brand-pink",
  Statement: "text-brand-purple",
  Curiosity: "text-brand-orange",
  Result: "text-emerald-600",
};

// Static copy for the EmptyHero estimate row. These are advertising figures —
// not derived from the real run since by definition there is no run yet.
export const EMPTY_RUN_ESTIMATE = {
  estCredits: 4.3,
  estSeconds: 90,
};

// Cost (in credits) to generate an additional version of an existing run —
// either a new version of the current topic (the "+" button) or a first
// version of an alternate topic from the same research. Mirrors COST_REGEN
// in .claude/skills/script/workflow/run.py.
export const REGEN_VERSION_COST = 3;

// Pipeline step labels for the running hero (matches DB enum order).
export const PIPELINE_STEP_LABELS: Record<string, string> = {
  research: "RESEARCH",
  rank: "ANALYZE",
  script: "SCRIPT",
  finalize: "FINALIZE",
};

// Regenerate panel — angle options that map to the script skill's --angle flag.
// `key` maps directly to the workflow `angle` argument. The label/sublabel
// for non-winning angles comes from the live run's run_topics rows at render
// time.
export type RegenAngleKey = "winning" | "alt_1" | "alt_2" | "alt_3";

export function topicToTodayTopic(t: Topic, sourceLabel: string): TodayTopic {
  return {
    id: t.id,
    title: t.title,
    source: sourceLabel,
    isGenerated: t.versions.length > 0,
    versionCount: t.versions.length,
    isFavorite: t.versions.some((v) => v.isFavorite),
    cost: t.versions.length === 0 ? "~3 credits" : undefined,
    versions: t.versions,
  };
}

export function angleToSourceLabel(angle: string, rank: number): string {
  const map: Record<string, string> = {
    how_to: "How-to angle",
    story: "Story angle",
    contrarian: "Contrarian angle",
    listicle: "Listicle angle",
    reaction: "Reaction angle",
  };
  const label = map[angle] ?? "Topic";
  return rank === 1 ? `Topic #1 — ${label} (winning)` : `Topic #${rank} — ${label}`;
}

export function pageStateFromRun(run: TodayRun | null | undefined): PageState {
  if (!run) return "no_history";
  switch (run.status) {
    case "ready":
      return "ready";
    case "failed":
      return "failed";
    case "canceled":
      return "failed";
    case "queued":
    case "researching":
    case "scripting":
      return "running";
    default:
      return "ready";
  }
}
