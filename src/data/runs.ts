import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createRunFn, retryRunFn, runPipelineFn, getRunStatusFn } from "@/rpc/runs.functions";
import { getTodayRunFn, getHistoryFn } from "@/rpc/today.functions";
import { regenerateScriptFn, toggleFavoriteFn } from "@/rpc/scripts.functions";

export type { RunSummary, RunStatus, StepKey, StepStatus } from "@/rpc/runs.functions";
export type {
  TodayRun,
  Topic,
  Version,
  Hook,
  HookType,
  SignalRow,
  TopicChartRow,
  PipelineStepRow,
  HistoryEntry,
} from "@/rpc/today.functions";

// ────────────────────────────────────────────────────────────
// Queries
// ────────────────────────────────────────────────────────────

export function useTodayRunQuery(runId?: string) {
  return useQuery({
    queryKey: ["today", runId ?? null],
    queryFn: () => getTodayRunFn({ data: runId ? { runId } : {} }),
    refetchInterval: (q) => {
      const data = q.state.data;
      if (!data) return false;
      // Keep polling while pipeline is in flight.
      return ["queued", "researching", "scripting"].includes(data.status) ? 3000 : false;
    },
    staleTime: 0,
  });
}

export function useHistoryQuery(opts?: { excludeRunId?: string; limit?: number }) {
  return useQuery({
    queryKey: ["history", opts?.excludeRunId ?? null, opts?.limit ?? 10],
    queryFn: () =>
      getHistoryFn({
        data: { excludeRunId: opts?.excludeRunId, limit: opts?.limit ?? 10 },
      }),
    staleTime: 30_000,
  });
}

// ────────────────────────────────────────────────────────────
// Mutations
// ────────────────────────────────────────────────────────────

/**
 * Create a fresh run for the current user. Inserts the runs row + 4
 * run_pipeline_steps and returns the new runId. Does NOT start the pipeline
 * — caller should follow with useRunPipelineMutation.
 */
export function useCreateRunMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => createRunFn({ data: { trigger: "manual" } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["today"] });
      qc.invalidateQueries({ queryKey: ["history"] });
    },
    onError: (e: unknown) => toast.error(`Failed to create run: ${(e as Error).message}`),
  });
}

/**
 * Run the pipeline (research → rank → script) for an existing run. Long-running
 * — uses a Python subprocess chain server-side. UI should keep polling
 * getTodayRunFn while this is in flight.
 */
export function useRunPipelineMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (runId: string) => runPipelineFn({ data: { runId, fromStep: "research" } }),
    onSuccess: (_data, runId) => {
      qc.invalidateQueries({ queryKey: ["today"] });
      qc.invalidateQueries({ queryKey: ["history"] });
      qc.invalidateQueries({ queryKey: ["plan"] });
      qc.invalidateQueries({ queryKey: ["header-meta"] });
      qc.invalidateQueries({ queryKey: ["run-status", runId] });
    },
  });
}

/**
 * Retry a failed run from the failed step. Resets the failed step + downstream
 * steps to 'pending' and re-invokes the Python pipeline.
 */
export function useRetryRunMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (runId: string) => retryRunFn({ data: { runId } }),
    onSuccess: (data, runId) => {
      qc.invalidateQueries({ queryKey: ["today"] });
      qc.invalidateQueries({ queryKey: ["history"] });
      qc.invalidateQueries({ queryKey: ["plan"] });
      qc.invalidateQueries({ queryKey: ["header-meta"] });
      qc.invalidateQueries({ queryKey: ["run-status", runId] });
      toast.success(`Restarted from "${data.restartedFrom}"`);
    },
    onError: (e: unknown) => toast.error(`Retry failed: ${(e as Error).message}`),
  });
}

/**
 * Generate a new script version for an existing run. Calls the Python script
 * skill with the chosen angle (winning|alt_1|alt_2|alt_3) and optional feedback.
 */
export function useRegenerateScriptMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      runId: string;
      angle?: "winning" | "alt_1" | "alt_2" | "alt_3";
      feedback?: string;
    }) =>
      regenerateScriptFn({
        data: {
          runId: input.runId,
          angle: input.angle ?? "winning",
          feedback: input.feedback,
        },
      }),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["today", vars.runId] });
      qc.invalidateQueries({ queryKey: ["today", null] });
      qc.invalidateQueries({ queryKey: ["plan"] });
      qc.invalidateQueries({ queryKey: ["header-meta"] });
      qc.invalidateQueries({ queryKey: ["credit-ledger"] });
    },
    onError: (e: unknown) => toast.error(`Regenerate failed: ${(e as Error).message}`),
  });
}

/**
 * Set a script version as the favorite for its run (clears other versions'
 * is_favorite flag). Stored in script_versions.metadata.is_favorite.
 */
export function useToggleFavoriteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { runId: string; versionId: string }) => toggleFavoriteFn({ data: input }),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["today", vars.runId] });
      qc.invalidateQueries({ queryKey: ["today", null] });
    },
    onError: (e: unknown) => toast.error(`Couldn't update favorite: ${(e as Error).message}`),
  });
}

/** Server-fn re-export for direct query usage in routes/components. */
export { getRunStatusFn };
