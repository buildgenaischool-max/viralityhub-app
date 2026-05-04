import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

// ────────────────────────────────────────────────────────────
// regenerateScript — invoke the Python script skill with --angle/--feedback
// ────────────────────────────────────────────────────────────

const RegenInput = z.object({
  runId: z.string().uuid(),
  angle: z.enum(["winning", "alt_1", "alt_2", "alt_3"]).default("winning"),
  feedback: z.string().max(2000).optional(),
});

export const regenerateScriptFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => RegenInput.parse(i))
  .handler(async ({ data, context }): Promise<{ ok: boolean; error?: string }> => {
    const { userId } = context;
    const { data: run } = await supabaseAdmin
      .from("runs")
      .select("id, user_id, status")
      .eq("id", data.runId)
      .maybeSingle();
    if (!run || run.user_id !== userId) {
      throw new Error("regenerateScript: run not found or not yours");
    }

    const { spawn } = await import("node:child_process");
    const path = await import("node:path");
    const fs = await import("node:fs");

    const projectRoot = process.cwd();
    const script = path.join(projectRoot, ".claude", "skills", "script", "workflow", "run.py");
    const pythonExe =
      process.env.PYTHON_EXECUTABLE || (process.platform === "win32" ? "python" : "python3");

    const logsDir = path.join(projectRoot, ".tmp", "skill-logs");
    fs.mkdirSync(logsDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const logPath = path.join(logsDir, `${data.runId}_regen-${data.angle}_${stamp}.log`);
    const out = fs.createWriteStream(logPath, { flags: "a" });

    const args = [script, data.runId, "--angle", data.angle];
    if (data.feedback) args.push("--feedback", data.feedback);

    const exitCode: number = await new Promise((resolve) => {
      const proc = spawn(pythonExe, args, {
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
      return { ok: false, error: `regen exited ${exitCode}. See ${logPath}` };
    }
    return { ok: true };
  });

// ────────────────────────────────────────────────────────────
// toggleFavorite — set is_favorite in script_versions.metadata
// (one favorite per run; clears the others on the same run)
// ────────────────────────────────────────────────────────────

const FavoriteInput = z.object({
  runId: z.string().uuid(),
  versionId: z.string().uuid(),
});

export const toggleFavoriteFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => FavoriteInput.parse(i))
  .handler(async ({ data, context }): Promise<{ ok: boolean }> => {
    const { userId } = context;
    const { data: run } = await supabaseAdmin
      .from("runs")
      .select("id, user_id")
      .eq("id", data.runId)
      .maybeSingle();
    if (!run || run.user_id !== userId) {
      throw new Error("toggleFavorite: run not found or not yours");
    }

    const { data: versions } = await supabaseAdmin
      .from("script_versions")
      .select("id, metadata")
      .eq("run_id", data.runId);

    for (const v of (versions ?? []) as Array<{
      id: string;
      metadata: Record<string, unknown> | null;
    }>) {
      const meta = (v.metadata ?? {}) as Record<string, unknown>;
      const next = { ...meta, is_favorite: v.id === data.versionId };
      await supabaseAdmin.from("script_versions").update({ metadata: next }).eq("id", v.id);
    }
    return { ok: true };
  });
