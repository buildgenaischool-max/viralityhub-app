import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { RunStatus, StepKey, StepStatus } from "@/rpc/runs.functions";

// ────────────────────────────────────────────────────────────
// Public types — consumed by /today route + components
// ────────────────────────────────────────────────────────────

export type HookType = "Question" | "Statement" | "Curiosity" | "Result";
export const HOOK_TYPE_BY_POSITION: HookType[] = ["Question", "Statement", "Curiosity", "Result"];

export type Hook = {
  type: HookType;
  text: string;
  // Rich fields populated for new versions; absent on legacy rows.
  wordCount?: number;
  patternNote?: string;
  translationCue?: string | null;
  recommended?: boolean;
};

export type ScriptBeat = {
  time: string;
  direction: string;
  line: string;
};

export type BrollShot = {
  time: string;
  label?: string | null;
  visual: string;
  overlay?: string | null;
  sfx?: string | null;
  mood?: string | null;
};

export type BrollPlan = {
  pacing: string;
  shots: BrollShot[];
  optional: string[];
};

export type ScriptNotes = {
  whyThisWorks: string[];
  whatToTest: string[];
};

export type Version = {
  id: string;
  topicId: string;
  version: number;
  label: string;
  isCurrent: boolean;
  isFavorite: boolean;
  userFeedback: string | null;
  angleKey: string | null;
  createdAt: string;
  cost: string;
  hooks: Hook[];
  bodyScript: string;
  bodyMeta: string; // computed: e.g. "118 words"
  bRollNotes: string[]; // legacy flat list (kept for fallback)
  caption: string;
  // Rich fields — null on legacy versions written before the rich pipeline.
  beats: ScriptBeat[] | null;
  bRoll: BrollPlan | null;
  notes: ScriptNotes | null;
};

export type SignalRow = {
  id: string;
  platform: "instagram" | "reddit" | "twitter";
  title: string;
  url: string | null;
  handle: string | null;
  views: number | null;
  likes: number | null;
  comments: number | null;
  postedAt: string | null;
  hook: string | null;
  excerpt: string | null;
};

export type TopicChartRow = {
  rank: number;
  topic: string;
  count: number;
};

export type Topic = {
  id: string;
  title: string;
  angle: string; // how_to | story | contrarian | listicle | reaction
  rank: number;
  selected: boolean;
  signalCount: number;
  rationale: string | null;
  versions: Version[];
};

export type PipelineStepRow = {
  step: StepKey;
  status: StepStatus;
  startedAt: string | null;
  finishedAt: string | null;
  substeps: Array<{ label: string; status: string; meta?: string }>;
  errorMessage: string | null;
};

export type TodayRun = {
  runId: string;
  status: RunStatus;
  triggeredAt: string;
  finishedAt: string | null;
  error: string | null;
  selectedTopicId: string | null;
  steps: PipelineStepRow[];
  topics: Topic[];
  signals: {
    instagram: SignalRow[];
    reddit: SignalRow[];
    twitter: SignalRow[];
  };
  topicChart: TopicChartRow[];
};

export type HistoryEntry = {
  id: string;
  date: string; // "Apr 24"
  fullDate: string; // "Apr 24, 2026"
  topic: string;
  versions: number;
  status: RunStatus;
};

// ────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────

function fmtDateShort(iso: string): string {
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "2-digit" });
}
function fmtDateFull(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}
function fmtTimeShort(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

type ScriptVersionRow = {
  id: string;
  run_id: string;
  topic_id: string | null;
  user_id: string;
  version: number;
  body: string | null;
  caption: string | null;
  is_current: boolean;
  generated_by: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

type ScriptHookRow = {
  id: string;
  version_id: string;
  position: number;
  text: string;
};

type ScriptBrollRow = {
  id: string;
  version_id: string;
  position: number;
  timestamp_label: string | null;
  note: string;
};

function asStringArray(v: unknown): string[] {
  return Array.isArray(v)
    ? v.map((x) => String(x ?? "").trim()).filter(Boolean)
    : [];
}

function buildVersion(
  v: ScriptVersionRow,
  hooks: ScriptHookRow[],
  brolls: ScriptBrollRow[],
): Version {
  const meta = (v.metadata ?? {}) as Record<string, unknown>;
  const metaHooks = Array.isArray(meta.hooks)
    ? (meta.hooks as Array<Record<string, unknown>>)
    : null;

  // Prefer typed hooks from metadata; fall back to script_hooks rows by position.
  const hookList: Hook[] = metaHooks
    ? metaHooks.map((h) => {
        const text = String(h.text ?? "");
        const wc =
          typeof h.word_count === "number" && h.word_count > 0
            ? h.word_count
            : text.split(/\s+/).filter(Boolean).length;
        const cue =
          typeof h.translation_cue === "string" && h.translation_cue.trim()
            ? h.translation_cue.trim()
            : null;
        return {
          type: (h.type as HookType) ?? "Question",
          text,
          wordCount: wc,
          patternNote:
            typeof h.pattern_note === "string" ? (h.pattern_note as string) : "",
          translationCue: cue,
          recommended: h.recommended === true,
        };
      })
    : hooks
        .slice()
        .sort((a, b) => a.position - b.position)
        .map((h) => ({
          type: HOOK_TYPE_BY_POSITION[h.position] ?? "Question",
          text: h.text ?? "",
        }));

  const brollLegacy = brolls
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((b) => (b.timestamp_label ? `${b.timestamp_label} — ${b.note}` : b.note));

  // Rich beats: from metadata.beats only (no fallback table).
  const metaBeats = Array.isArray(meta.beats)
    ? (meta.beats as Array<Record<string, unknown>>)
    : null;
  const beats: ScriptBeat[] | null = metaBeats
    ? metaBeats
        .map((b) => ({
          time: String(b.time ?? "").trim(),
          direction: String(b.direction ?? "").trim(),
          line: String(b.line ?? "").trim(),
        }))
        .filter((b) => b.line)
    : null;

  // Rich b-roll: from metadata.broll only.
  const metaBroll =
    meta.broll && typeof meta.broll === "object"
      ? (meta.broll as Record<string, unknown>)
      : null;
  const bRoll: BrollPlan | null = metaBroll
    ? {
        pacing: String(metaBroll.pacing ?? "").trim(),
        shots: Array.isArray(metaBroll.shots)
          ? (metaBroll.shots as Array<Record<string, unknown>>)
              .map((s) => ({
                time: String(s.time ?? "").trim(),
                label:
                  typeof s.label === "string" && s.label.trim()
                    ? s.label.trim()
                    : null,
                visual: String(s.visual ?? "").trim(),
                overlay:
                  typeof s.overlay === "string" && s.overlay.trim()
                    ? s.overlay.trim()
                    : null,
                sfx:
                  typeof s.sfx === "string" && s.sfx.trim() ? s.sfx.trim() : null,
                mood:
                  typeof s.mood === "string" && s.mood.trim() ? s.mood.trim() : null,
              }))
              .filter((s) => s.visual)
          : [],
        optional: asStringArray(metaBroll.optional),
      }
    : null;

  // Notes — composed server-side at generation time, stored under metadata.notes.
  const metaNotes =
    meta.notes && typeof meta.notes === "object"
      ? (meta.notes as Record<string, unknown>)
      : null;
  const notes: ScriptNotes | null = metaNotes
    ? {
        whyThisWorks: asStringArray(metaNotes.why_this_works),
        whatToTest: asStringArray(metaNotes.what_to_test),
      }
    : null;

  const bodyText = v.body ?? "";
  const wordCount = bodyText.trim().split(/\s+/).filter(Boolean).length;
  const bodyMeta = `${wordCount} words`;

  return {
    id: v.id,
    topicId: v.topic_id ?? "",
    version: v.version,
    label: typeof meta.label === "string" ? (meta.label as string) : `V${v.version}`,
    isCurrent: !!v.is_current,
    isFavorite: meta.is_favorite === true,
    userFeedback: typeof meta.user_feedback === "string" ? (meta.user_feedback as string) : null,
    angleKey: typeof meta.angle_key === "string" ? (meta.angle_key as string) : null,
    createdAt: fmtTimeShort(v.created_at),
    cost: v.version === 1 ? "6 credits" : "3 credits",
    hooks: hookList,
    bodyScript: bodyText,
    bodyMeta,
    bRollNotes: brollLegacy,
    caption: v.caption ?? "",
    beats,
    bRoll,
    notes,
  };
}

const TOP_SIGNALS_PER_PLATFORM = 5;

function pickPlatformSignals(
  rows: Array<Record<string, unknown>>,
  platform: "instagram" | "reddit" | "twitter",
): SignalRow[] {
  const filtered = rows.filter((r) => r.platform === platform);
  if (filtered.length === 0) return [];
  filtered.sort((a, b) => {
    const va = Number(a.views ?? 0) + Number(a.likes ?? 0) * 3 + Number(a.comments ?? 0) * 5;
    const vb = Number(b.views ?? 0) + Number(b.likes ?? 0) * 3 + Number(b.comments ?? 0) * 5;
    return vb - va;
  });
  return filtered.slice(0, TOP_SIGNALS_PER_PLATFORM).map((r) => {
    const payload = (r.payload as Record<string, unknown> | null) ?? {};
    const pickStr = (...keys: string[]): string | null => {
      for (const k of keys) {
        const v = payload[k];
        if (typeof v === "string" && v.trim()) return v.trim();
      }
      return null;
    };
    let handle: string | null = null;
    if (platform === "instagram") {
      const u = pickStr("owner_username", "ownerUsername", "handle", "author");
      handle = u ? `@${u.replace(/^@/, "")}` : null;
    } else if (platform === "twitter") {
      const u = pickStr("username", "userName", "handle", "author");
      handle = u ? `@${u.replace(/^@/, "")}` : null;
    } else {
      const sub = pickStr("subreddit");
      if (sub) handle = `r/${sub.replace(/^r\//, "")}`;
      else handle = pickStr("author", "handle");
    }
    const hook =
      typeof payload.hook === "string"
        ? (payload.hook as string)
        : typeof payload.transcript === "string"
          ? String(payload.transcript).slice(0, 240)
          : null;
    const excerpt =
      typeof payload.excerpt === "string"
        ? (payload.excerpt as string)
        : typeof payload.body === "string"
          ? String(payload.body).slice(0, 240)
          : null;
    return {
      id: String(r.id),
      platform,
      title: String(r.title ?? ""),
      url: (r.url as string | null) ?? null,
      handle,
      views: r.views == null ? null : Number(r.views),
      likes: r.likes == null ? null : Number(r.likes),
      comments: r.comments == null ? null : Number(r.comments),
      postedAt: (r.posted_at as string | null) ?? null,
      hook,
      excerpt,
    };
  });
}

// ────────────────────────────────────────────────────────────
// getTodayRun — newest run for the user with all derived data
// ────────────────────────────────────────────────────────────

const GetTodayInput = z.object({ runId: z.string().uuid().optional() }).default({});

export const getTodayRunFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => GetTodayInput.parse(i ?? {}))
  .handler(async ({ data, context }): Promise<TodayRun | null> => {
    const { userId } = context;

    let runRow: Record<string, unknown> | null = null;
    if (data.runId) {
      const { data: row } = await supabaseAdmin
        .from("runs")
        .select(
          "id, user_id, status, triggered_at, finished_at, error, selected_topic_id, metadata",
        )
        .eq("id", data.runId)
        .maybeSingle();
      if (!row || row.user_id !== userId) return null;
      runRow = row as Record<string, unknown>;
    } else {
      const { data: row } = await supabaseAdmin
        .from("runs")
        .select(
          "id, user_id, status, triggered_at, finished_at, error, selected_topic_id, metadata",
        )
        .eq("user_id", userId)
        .order("triggered_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!row) return null;
      runRow = row as Record<string, unknown>;
    }

    const runId = String(runRow.id);

    const [{ data: stepRows }, { data: topicRows }, { data: versionRows }, { data: signalRows }] =
      await Promise.all([
        supabaseAdmin
          .from("run_pipeline_steps")
          .select("step, status, started_at, finished_at, log")
          .eq("run_id", runId),
        supabaseAdmin
          .from("run_topics")
          .select("id, title, angle, rank, signal_count, score, rationale, selected")
          .eq("run_id", runId)
          .order("rank", { ascending: true }),
        supabaseAdmin
          .from("script_versions")
          .select(
            "id, run_id, topic_id, user_id, version, body, caption, is_current, generated_by, metadata, created_at",
          )
          .eq("run_id", runId)
          .order("created_at", { ascending: true }),
        supabaseAdmin
          .from("competitor_signals")
          .select("id, platform, title, url, views, likes, comments, posted_at, payload")
          .eq("run_id", runId),
      ]);

    const versionIds = (versionRows ?? []).map((v) => v.id as string);
    const [{ data: hookRows }, { data: brollRows }, { data: topicChartJoins }] = await Promise.all([
      versionIds.length > 0
        ? supabaseAdmin
            .from("script_hooks")
            .select("id, version_id, position, text")
            .in("version_id", versionIds)
        : Promise.resolve({ data: [] as ScriptHookRow[] }),
      versionIds.length > 0
        ? supabaseAdmin
            .from("script_broll_notes")
            .select("id, version_id, position, timestamp_label, note")
            .in("version_id", versionIds)
        : Promise.resolve({ data: [] as ScriptBrollRow[] }),
      runRow.selected_topic_id
        ? supabaseAdmin
            .from("topic_signals")
            .select("topic_id, signal_id, weight")
            .eq("topic_id", runRow.selected_topic_id as string)
            .order("weight", { ascending: true })
        : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    ]);

    // Group hooks/brolls by version
    const hooksByVersion = new Map<string, ScriptHookRow[]>();
    for (const h of (hookRows ?? []) as ScriptHookRow[]) {
      const arr = hooksByVersion.get(h.version_id) ?? [];
      arr.push(h);
      hooksByVersion.set(h.version_id, arr);
    }
    const brollByVersion = new Map<string, ScriptBrollRow[]>();
    for (const b of (brollRows ?? []) as ScriptBrollRow[]) {
      const arr = brollByVersion.get(b.version_id) ?? [];
      arr.push(b);
      brollByVersion.set(b.version_id, arr);
    }

    // Group versions by topic_id
    const versionsByTopic = new Map<string, Version[]>();
    for (const v of (versionRows ?? []) as ScriptVersionRow[]) {
      const built = buildVersion(v, hooksByVersion.get(v.id) ?? [], brollByVersion.get(v.id) ?? []);
      const topicId = v.topic_id ?? "";
      const arr = versionsByTopic.get(topicId) ?? [];
      arr.push(built);
      versionsByTopic.set(topicId, arr);
    }

    const topics: Topic[] = ((topicRows ?? []) as Array<Record<string, unknown>>).map((t) => ({
      id: String(t.id),
      title: String(t.title ?? ""),
      angle: String(t.angle ?? ""),
      rank: Number(t.rank ?? 0),
      selected: !!t.selected,
      signalCount: Number(t.signal_count ?? 0),
      rationale: (t.rationale as string | null) ?? null,
      versions: versionsByTopic.get(String(t.id)) ?? [],
    }));

    // Pipeline steps shape
    const order: StepKey[] = ["research", "rank", "script", "finalize"];
    const stepsMap = new Map<string, Record<string, unknown>>();
    for (const s of (stepRows ?? []) as Array<Record<string, unknown>>) {
      stepsMap.set(String(s.step), s);
    }
    const steps: PipelineStepRow[] = order.map((step) => {
      const row = stepsMap.get(step);
      const log = (row?.log as Record<string, unknown> | null) ?? {};
      const sub = (log.substeps as Record<string, unknown> | null) ?? {};
      const subList = Object.entries(sub).flatMap(([label, raw]) => {
        // Substeps are stored in two shapes by the workflow scripts:
        //  - string ("pending" | "done (3)" | "failed -> ..."), used by analyze/script
        //  - object ({status, items?, error?, reason?}), used by research
        // Plus research appends an `errors: {platform: msg}` aggregate dict and an
        // analyze step appends `llm_failed_reason: string|null` — both are summary
        // payloads, not user-visible substeps.
        if (label === "errors" || label === "llm_failed_reason") return [];

        let status = "running";
        let meta = "";

        if (raw && typeof raw === "object") {
          const o = raw as Record<string, unknown>;
          const s = String(o.status ?? "").toLowerCase();
          status =
            s === "done"
              ? "done"
              : s === "failed"
                ? "failed"
                : s === "skipped"
                  ? "skipped"
                  : s === "pending"
                    ? "pending"
                    : "running";
          if (s === "done" && typeof o.items === "number") {
            meta = `${o.items} item${o.items === 1 ? "" : "s"}`;
          } else if (s === "failed" && typeof o.error === "string") {
            meta = o.error.length > 120 ? o.error.slice(0, 117) + "…" : o.error;
          } else if (s === "skipped" && typeof o.reason === "string") {
            meta = `skipped — ${o.reason}`;
          } else if (typeof o.reason === "string") {
            meta = o.reason;
          }
        } else {
          const value = String(raw ?? "");
          const lower = value.toLowerCase();
          status = lower.startsWith("done")
            ? "done"
            : lower.startsWith("failed")
              ? "failed"
              : "running";
          meta = value;
        }

        return [{ label, status, meta }];
      });
      return {
        step,
        status: ((row?.status as StepStatus | undefined) ?? "pending") as StepStatus,
        startedAt: (row?.started_at as string | null) ?? null,
        finishedAt: (row?.finished_at as string | null) ?? null,
        substeps: subList,
        errorMessage: (log.error_message as string | null) ?? null,
      };
    });

    // Top 5 signals per platform
    const signals = {
      instagram: pickPlatformSignals(
        (signalRows ?? []) as Array<Record<string, unknown>>,
        "instagram",
      ),
      reddit: pickPlatformSignals((signalRows ?? []) as Array<Record<string, unknown>>, "reddit"),
      twitter: pickPlatformSignals((signalRows ?? []) as Array<Record<string, unknown>>, "twitter"),
    };

    // Topic chart — prefer the LLM-ranked list of real topic titles persisted
    // by the analyze step at runs.metadata.topic_chart (up to 10 entries on
    // new runs). For older runs that don't have it, fall back to the 4-pick
    // run_topics view so the chart still renders.
    const meta = (runRow.metadata as Record<string, unknown> | null) ?? {};
    const metaChart = Array.isArray(meta.topic_chart)
      ? (meta.topic_chart as Array<Record<string, unknown>>)
      : null;
    let topicChart: TopicChartRow[];
    if (metaChart && metaChart.length > 0) {
      topicChart = metaChart
        .map((r, i) => ({
          rank: typeof r.rank === "number" ? (r.rank as number) : i + 1,
          topic: String(r.topic ?? ""),
          count: typeof r.count === "number" ? (r.count as number) : 0,
        }))
        .filter((r) => r.topic);
    } else {
      topicChart = topics
        .slice()
        .sort((a, b) => b.signalCount - a.signalCount)
        .map((t, i) => ({
          rank: i + 1,
          topic: t.title,
          count: t.signalCount,
        }));
      if (runRow.selected_topic_id && (topicChartJoins ?? []).length > 0) {
        const winner = topicChart.find(
          (r) => r.topic === topics.find((t) => t.id === runRow!.selected_topic_id)?.title,
        );
        if (winner) winner.count = (topicChartJoins ?? []).length;
      }
    }

    return {
      runId,
      status: (runRow.status as RunStatus) ?? "queued",
      triggeredAt: String(runRow.triggered_at ?? ""),
      finishedAt: (runRow.finished_at as string | null) ?? null,
      error: (runRow.error as string | null) ?? null,
      selectedTopicId: (runRow.selected_topic_id as string | null) ?? null,
      steps,
      topics,
      signals,
      topicChart,
    };
  });

// ────────────────────────────────────────────────────────────
// getHistory — past runs for the user
// ────────────────────────────────────────────────────────────

const HistoryInput = z
  .object({
    excludeRunId: z.string().uuid().optional(),
    limit: z.number().int().min(1).max(50).default(10),
  })
  .default({ limit: 10 });

export const getHistoryFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => HistoryInput.parse(i ?? {}))
  .handler(async ({ data, context }): Promise<{ entries: HistoryEntry[]; total: number }> => {
    const { userId } = context;

    const baseQuery = supabaseAdmin
      .from("runs")
      .select("id, status, triggered_at, selected_topic_id", { count: "exact" })
      .eq("user_id", userId)
      .order("triggered_at", { ascending: false })
      .limit(data.limit);

    const { data: runs, count } = data.excludeRunId
      ? await baseQuery.neq("id", data.excludeRunId)
      : await baseQuery;

    const runIds = (runs ?? []).map((r) => String(r.id));
    if (runIds.length === 0) {
      return { entries: [], total: count ?? 0 };
    }

    // Fetch winning topic title + version count per run.
    const [{ data: topicRows }, { data: versionRows }] = await Promise.all([
      supabaseAdmin.from("run_topics").select("run_id, title, selected").in("run_id", runIds),
      supabaseAdmin.from("script_versions").select("run_id").in("run_id", runIds),
    ]);

    const titleByRun = new Map<string, string>();
    for (const t of (topicRows ?? []) as Array<{
      run_id: string;
      title: string;
      selected: boolean;
    }>) {
      if (t.selected || !titleByRun.has(t.run_id)) titleByRun.set(t.run_id, t.title);
    }
    const versionCountByRun = new Map<string, number>();
    for (const v of (versionRows ?? []) as Array<{ run_id: string }>) {
      versionCountByRun.set(v.run_id, (versionCountByRun.get(v.run_id) ?? 0) + 1);
    }

    const entries: HistoryEntry[] = (runs ?? []).map((r) => ({
      id: String(r.id),
      date: fmtDateShort(String(r.triggered_at)),
      fullDate: fmtDateFull(String(r.triggered_at)),
      topic: titleByRun.get(String(r.id)) ?? "(no topic)",
      versions: versionCountByRun.get(String(r.id)) ?? 0,
      status: (r.status as RunStatus) ?? "queued",
    }));

    return { entries, total: count ?? entries.length };
  });
