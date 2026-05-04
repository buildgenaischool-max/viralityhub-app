// Plan + credits state, backed by Supabase via server functions.
// `usePlan()` keeps the same return shape so existing consumers work unchanged.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getPlanState, type PlanState } from "@/rpc/billing.functions";
import {
  spendCreditsFn,
  unlockReelFn,
  listUnlockedReels,
} from "@/rpc/credits.functions";

const FALLBACK: PlanState = {
  name: "Free",
  included: 20,
  used: 0,
  remaining: 20,
  resetDate: "—",
  daysToReset: 0,
};

export type { PlanState };

export const planQueryOptions = {
  queryKey: ["plan"] as const,
  queryFn: () => getPlanState(),
  staleTime: 30_000,
};

export const unlocksQueryOptions = {
  queryKey: ["unlocks"] as const,
  queryFn: () => listUnlockedReels(),
  staleTime: 30_000,
};

/**
 * Hook used by the top-bar chip and any page that displays plan/credits.
 * Returns the same shape as the old mock store, plus async credit mutators.
 */
export function usePlan() {
  const qc = useQueryClient();
  const { data } = useQuery(planQueryOptions);
  const { data: unlocks } = useQuery(unlocksQueryOptions);

  const spendMutation = useMutation({
    mutationFn: spendCreditsFn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["plan"] });
      qc.invalidateQueries({ queryKey: ["header-meta"] });
      qc.invalidateQueries({ queryKey: ["credit-ledger"] });
    },
  });

  const unlockMutation = useMutation({
    mutationFn: unlockReelFn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["plan"] });
      qc.invalidateQueries({ queryKey: ["unlocks"] });
      qc.invalidateQueries({ queryKey: ["header-meta"] });
      qc.invalidateQueries({ queryKey: ["credit-ledger"] });
    },
  });

  const plan = data ?? FALLBACK;
  const unlockedSet = new Set(unlocks ?? []);

  return {
    ...plan,
    /** Spend `n` credits. If `reelId` is provided, treat as a reel unlock (idempotent). */
    useCredits: async (n: number, reelId?: string): Promise<boolean> => {
      if (reelId) {
        if (unlockedSet.has(reelId)) return true;
        const res = await unlockMutation.mutateAsync({
          data: { reelRef: reelId, amount: n },
        });
        return res.ok;
      }
      const res = await spendMutation.mutateAsync({
        data: { amount: n, reason: "adjustment" },
      });
      return res.ok;
    },
    isUnlocked: (reelId: string) => unlockedSet.has(reelId),
  };
}

// Back-compat shim — prefer `usePlan()` in components that need updates.
export const PLAN: PlanState = FALLBACK;
