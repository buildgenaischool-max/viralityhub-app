import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SpendInput = z.object({
  amount: z.number().positive(),
  reason: z.enum([
    "run_research",
    "run_script",
    "regen",
    "reel_unlock",
    "reel_analysis",
    "transcript",
    "script_rewrite",
    "adjustment",
  ]),
  refTable: z.string().max(64).optional(),
  refId: z.string().uuid().optional(),
});

export const spendCreditsFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => SpendInput.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase.rpc("spend_credits", {
      _user_id: userId,
      _amount: data.amount,
      _reason: data.reason,
      _ref_table: data.refTable ?? null,
      _ref_id: data.refId ?? null,
      _metadata: {},
    });
    if (error) {
      return { ok: false as const, error: error.message };
    }
    return { ok: true as const };
  });

const UnlockInput = z.object({
  reelRef: z.string().min(1).max(255),
  amount: z.number().positive(),
});

export const unlockReelFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => UnlockInput.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: existing } = await supabase
      .from("script_unlocks")
      .select("id")
      .eq("user_id", userId)
      .eq("reel_ref", data.reelRef)
      .maybeSingle();
    if (existing) return { ok: true as const, alreadyUnlocked: true };

    const { error: spendErr } = await supabase.rpc("spend_credits", {
      _user_id: userId,
      _amount: data.amount,
      _reason: "reel_unlock",
      _ref_table: "script_unlocks",
      _ref_id: null,
      _metadata: { reel_ref: data.reelRef },
    });
    if (spendErr) return { ok: false as const, error: spendErr.message };

    await supabase
      .from("script_unlocks")
      .insert({ user_id: userId, reel_ref: data.reelRef });

    return { ok: true as const, alreadyUnlocked: false };
  });

export const listUnlockedReels = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<string[]> => {
    const { supabase, userId } = context;
    const { data } = await supabase
      .from("script_unlocks")
      .select("reel_ref")
      .eq("user_id", userId);
    return (data ?? []).map((r) => r.reel_ref);
  });

export type LedgerReason =
  | "run_research"
  | "run_script"
  | "regen"
  | "reel_unlock"
  | "reel_analysis"
  | "transcript"
  | "script_rewrite"
  | "adjustment"
  | "monthly_grant"
  | "topup"
  | "refund";

export type LedgerEntry = {
  id: string;
  createdAt: string;
  delta: number;
  reason: LedgerReason | string;
  refTable: string | null;
  refId: string | null;
  reelRef: string | null;
  topic: string | null;
  handle: string | null;
};

export type LedgerPage = {
  entries: LedgerEntry[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
};

const LedgerInput = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(25),
});

export const getCreditLedger = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => LedgerInput.parse(i ?? {}))
  .handler(async ({ data, context }): Promise<LedgerPage> => {
    const { supabase, userId } = context;
    const { page, pageSize } = data;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data: rows, count } = await supabase
      .from("credit_ledger")
      .select("id, created_at, delta, reason, ref_table, ref_id, metadata", {
        count: "exact",
      })
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(from, to);

    const entries: LedgerEntry[] = (rows ?? []).map((r) => {
      const meta = (r.metadata as Record<string, unknown> | null) ?? {};
      return {
        id: String(r.id),
        createdAt: r.created_at as string,
        delta: Number(r.delta),
        reason: r.reason as LedgerReason,
        refTable: (r.ref_table as string | null) ?? null,
        refId: (r.ref_id as string | null) ?? null,
        reelRef: typeof meta.reel_ref === "string" ? meta.reel_ref : null,
        topic: typeof meta.topic === "string" ? meta.topic : null,
        handle: typeof meta.handle === "string" ? meta.handle : null,
      };
    });

    const total = count ?? entries.length;
    return {
      entries,
      page,
      pageSize,
      total,
      hasMore: from + entries.length < total,
    };
  });

export type UsageBucket = {
  reason: LedgerReason | string;
  count: number;
  totalSpent: number;
};

export const getUsageThisMonth = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<UsageBucket[]> => {
    const { supabase, userId } = context;
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const { data } = await supabase
      .from("credit_ledger")
      .select("reason, delta")
      .eq("user_id", userId)
      .lt("delta", 0)
      .gte("created_at", monthStart.toISOString());

    const map = new Map<string, UsageBucket>();
    for (const row of data ?? []) {
      const reason = String(row.reason);
      const spent = Math.abs(Number(row.delta));
      const bucket = map.get(reason) ?? { reason, count: 0, totalSpent: 0 };
      bucket.count += 1;
      bucket.totalSpent += spent;
      map.set(reason, bucket);
    }
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  });
