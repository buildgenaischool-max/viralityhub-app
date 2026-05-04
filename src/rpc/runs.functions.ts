import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

// ────────────────────────────────────────────────────────────
// Public types
// ────────────────────────────────────────────────────────────

export type RunStatus =
  | "queued"
  | "researching"
  | "scripting"
  | "ready"
  | "failed"
  | "canceled";

export type StepKey = "research" | "rank" | "script" | "finalize";
export type StepStatus = "pending" | "running" | "done" | "failed" | "skipped";

export type RunSummary = {
  runId: string;
  status: RunStatus;
  triggeredAt: string;
  finishedAt: string | null;
  error: string | null;
  steps: Array<{ step: StepKey; status: StepStatus; error: string | null }>;
};

// ────────────────────────────────────────────────────────────
// createRun — insert runs row + 4 run_pipeline_steps rows
// ────────────────────────────────────────────────────────────

const CreateRunInput = z
  .object({
    trigger: z.enum(["manual", "cron", "retry"]).default("manual"),
  })
  .default({ trigger: "manual" });

export const createRunFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => CreateRunInput.parse(i ?? {}))
  .handler(async ({ data, context }): Promise<{ runId: string }> => {
    const { userId } = context;
    const { data: run, error } = await supabaseAdmin
      .from("runs")
      .insert({
        user_id: userId,
        status: "queued",
        triggered_at: new Date().toISOString(),
        metadata: { trigger: data.trigger, source: "createRunFn" },
      })
      .select("id")
      .single();
    if (error || !run) {
      throw new Error(`createRun: ${error?.message ?? "no row"}`);
    }
    const steps: StepKey[] = ["research", "rank", "script", "finalize"];
    const { error: stepsErr } = await supabaseAdmin
      .from("run_pipeline_steps")
      .insert(steps.map((s) => ({ run_id: run.id, step: s, status: "pending", log: {} })));
    if (stepsErr) {
      throw new Error(`createRun.steps: ${stepsErr.message}`);
    }
    return { runId: run.id };
  });

// ────────────────────────────────────────────────────────────
// runPipelineFn — spawn python skills sequentially
// ────────────────────────────────────────────────────────────
//
// IMPORTANT: This is a long-running server function (~5-8 minutes for a real
// scrape). Suitable for local dev / a Node host. In a serverless deployment
// move this to a worker queue (Tasks.md §4.2.1 production note).

const RunPipelineInput = z.object({
  runId: z.string().uuid(),
  fromStep: z.enum(["research", "rank", "script"]).default("research"),
});

export const runPipelineFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => RunPipelineInput.parse(i))
  .handler(async ({ data, context }): Promise<{ ok: boolean; lastStep: string; error?: string }> => {
    const { userId } = context;

    // Authz: user must own the run
    const { data: run } = await supabaseAdmin
      .from("runs")
      .select("id, user_id")
      .eq("id", data.runId)
      .maybeSingle();
    if (!run || run.user_id !== userId) {
      throw new Error("runPipeline: run not found or not yours");
    }

    return runPipelineUnchecked(data.runId, data.fromStep);
  });

// Server-only — bypasses auth middleware. Used by the cron endpoint after
// it iterates over users. Do NOT export to the client.
export async function runPipelineUnchecked(
  runId: string,
  fromStep: "research" | "rank" | "script" = "research",
): Promise<{ ok: boolean; lastStep: string; error?: string }> {
  const { spawn } = await import("node:child_process");
  const path = await import("node:path");
  const fs = await import("node:fs");

  const projectRoot = process.cwd();
  const skillsRoot = path.join(projectRoot, ".claude", "skills");

  const stepFiles: Record<string, [string, string[]]> = {
    research: [path.join(skillsRoot, "research", "workflow", "run.py"), [runId]],
    rank: [path.join(skillsRoot, "analyze", "workflow", "run.py"), [runId]],
    script: [path.join(skillsRoot, "script", "workflow", "run.py"), [runId]],
  };

  const order: Array<"research" | "rank" | "script"> = ["research", "rank", "script"];
  const startIdx = order.indexOf(fromStep);
  const sequence = order.slice(startIdx);

  const pythonExe = process.env.PYTHON_EXECUTABLE
    || (process.platform === "win32" ? "python" : "python3");

  const logsDir = path.join(projectRoot, ".tmp", "skill-logs");
  fs.mkdirSync(logsDir, { recursive: true });

  for (const step of sequence) {
    const [script, args] = stepFiles[step];
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const logPath = path.join(logsDir, `${runId}_${step}_${stamp}.log`);
    const out = fs.createWriteStream(logPath, { flags: "a" });

    const exitCode: number = await new Promise((resolve) => {
      const proc = spawn(pythonExe, [script, ...args], {
        cwd: projectRoot,
        env: { ...process.env, PYTHONIOENCODING: "utf-8" },
        windowsHide: true,
      });
      proc.stdout.pipe(out, { end: false });
      proc.stderr.pipe(out, { end: false });
      proc.on("close", (code) => {
        out.end();
        resolve(code ?? 1);
      });
      proc.on("error", (err) => {
        out.write(`\n[spawn error] ${err.message}\n`);
        out.end();
        resolve(1);
      });
    });

    if (exitCode !== 0) {
      return {
        ok: false,
        lastStep: step,
        error: `Step "${step}" exited ${exitCode}. See ${logPath}`,
      };
    }
  }

  return { ok: true, lastStep: sequence[sequence.length - 1] };
}

// ────────────────────────────────────────────────────────────
// retryRunFn — reset failed step (and any downstream) then re-run
// ────────────────────────────────────────────────────────────

const RetryInput = z.object({ runId: z.string().uuid() });

export const retryRunFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => RetryInput.parse(i))
  .handler(async ({ data, context }): Promise<{ ok: boolean; restartedFrom: StepKey; error?: string }> => {
    const { userId } = context;
    const { data: run } = await supabaseAdmin
      .from("runs")
      .select("id, user_id, status")
      .eq("id", data.runId)
      .maybeSingle();
    if (!run || run.user_id !== userId) {
      throw new Error("retryRun: run not found or not yours");
    }

    const { data: steps } = await supabaseAdmin
      .from("run_pipeline_steps")
      .select("step, status")
      .eq("run_id", data.runId)
      .order("step");

    const order: StepKey[] = ["research", "rank", "script", "finalize"];
    const failedIdx = (steps ?? []).findIndex((s) => s.status === "failed");
    const restartFrom: StepKey = failedIdx >= 0
      ? (steps?.[failedIdx]?.step as StepKey)
      : "research";

    const restartIdx = order.indexOf(restartFrom);
    const toReset = order.slice(restartIdx);
    await supabaseAdmin
      .from("run_pipeline_steps")
      .update({ status: "pending", started_at: null, finished_at: null, log: {} })
      .eq("run_id", data.runId)
      .in("step", toReset);

    await supabaseAdmin
      .from("runs")
      .update({ status: "queued", error: null, finished_at: null })
      .eq("id", data.runId);

    if (restartFrom === "finalize") {
      return { ok: true, restartedFrom: "finalize" };
    }
    const result = await runPipelineUnchecked(data.runId, restartFrom);
    return { ok: result.ok, restartedFrom: restartFrom, error: result.error };
  });

// ────────────────────────────────────────────────────────────
// getRunStatus — for /today polling
// ────────────────────────────────────────────────────────────

export const getRunStatusFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => z.object({ runId: z.string().uuid() }).parse(i))
  .handler(async ({ data, context }): Promise<RunSummary | null> => {
    const { userId } = context;
    const { data: run } = await supabaseAdmin
      .from("runs")
      .select("id, user_id, status, triggered_at, finished_at, error")
      .eq("id", data.runId)
      .maybeSingle();
    if (!run || run.user_id !== userId) return null;

    const { data: steps } = await supabaseAdmin
      .from("run_pipeline_steps")
      .select("step, status, log")
      .eq("run_id", data.runId)
      .order("step");

    return {
      runId: run.id as string,
      status: run.status as RunStatus,
      triggeredAt: run.triggered_at as string,
      finishedAt: (run.finished_at as string | null) ?? null,
      error: (run.error as string | null) ?? null,
      steps: (steps ?? []).map((s) => ({
        step: s.step as StepKey,
        status: s.status as StepStatus,
        error: ((s.log as { error_message?: string } | null)?.error_message ?? null),
      })),
    };
  });
