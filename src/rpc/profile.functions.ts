import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type HeaderMeta = {
  handle: string;
  niche: string;
  todayLabel: string;
  monthlyCredits: number;
  monthlyDollars: string;
  monthlyRuns: number;
  profileStrengthPct: number;
};

function fmtToday() {
  return new Date().toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export const getHeaderMeta = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<HeaderMeta> => {
    const { supabase, userId } = context;

    const [{ data: profile }, { data: setup }] = await Promise.all([
      supabase
        .from("profiles")
        .select("email, display_name")
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("creator_setup")
        .select("niche, profile_strength_pct")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    const handleRaw =
      profile?.display_name?.trim() ||
      profile?.email?.split("@")[0] ||
      "creator";
    const handle = handleRaw.startsWith("@") ? handleRaw : `@${handleRaw}`;

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const { data: spendRows } = await supabase
      .from("credit_ledger")
      .select("delta")
      .eq("user_id", userId)
      .lt("delta", 0)
      .gte("created_at", monthStart.toISOString());

    const spent = (spendRows ?? []).reduce(
      (sum, r) => sum + Math.abs(Number(r.delta)),
      0,
    );

    const { count: runsCount } = await supabase
      .from("runs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("triggered_at", monthStart.toISOString());

    return {
      handle,
      niche: setup?.niche ?? "",
      todayLabel: fmtToday(),
      monthlyCredits: Math.round(spent * 10) / 10,
      monthlyDollars: `$${(spent * 0.1).toFixed(2)}`,
      monthlyRuns: runsCount ?? 0,
      profileStrengthPct: setup?.profile_strength_pct ?? 0,
    };
  });
