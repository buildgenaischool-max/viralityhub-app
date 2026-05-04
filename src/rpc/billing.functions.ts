import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type PlanState = {
  name: string;
  included: number;
  used: number;
  remaining: number;
  resetDate: string; // e.g. "May 5"
  daysToReset: number;
};

const FREE_FALLBACK: PlanState = {
  name: "Free",
  included: 20,
  used: 0,
  remaining: 20,
  resetDate: "—",
  daysToReset: 0,
};

function fmtMonthDay(d: Date) {
  return d.toLocaleString("en-US", { month: "short", day: "numeric" });
}

export const getPlanState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PlanState> => {
    const { supabase, userId } = context;

    // 1. Expire any active/trialing subs whose period has elapsed.
    //    Done before the read so the next query returns fresh state.
    await supabase
      .from("subscriptions")
      .update({ status: "expired" })
      .eq("user_id", userId)
      .in("status", ["active", "trialing"])
      .lt("current_period_end", new Date().toISOString());

    // 2. Fetch active subscription + plan
    let { data: sub } = await supabase
      .from("subscriptions")
      .select("id, current_period_end, plans:plan_id(name, monthly_credits, tier)")
      .eq("user_id", userId)
      .in("status", ["active", "trialing"])
      .order("current_period_end", { ascending: false })
      .limit(1)
      .maybeSingle();

    // 2. Bootstrap: if no sub, create a Free one and grant initial credits.
    if (!sub) {
      const { data: freePlan } = await supabase
        .from("plans")
        .select("id, name, monthly_credits")
        .eq("tier", "free")
        .eq("interval", "monthly")
        .maybeSingle();

      if (freePlan) {
        const periodEnd = new Date();
        periodEnd.setDate(periodEnd.getDate() + 30);
        const { data: newSub } = await supabase
          .from("subscriptions")
          .insert({
            user_id: userId,
            plan_id: freePlan.id,
            status: "active",
            current_period_end: periodEnd.toISOString(),
          })
          .select("id, current_period_end, plans:plan_id(name, monthly_credits, tier)")
          .single();
        sub = newSub;

        // One-time grant via ledger so balance reflects monthly credits.
        await supabase.rpc("grant_credits", {
          _user_id: userId,
          _amount: freePlan.monthly_credits,
          _reason: "monthly_grant",
          _metadata: { bootstrap: true },
        });
      }
    }

    if (!sub) return FREE_FALLBACK;

    const plan = Array.isArray(sub.plans) ? sub.plans[0] : sub.plans;
    const included = plan?.monthly_credits ?? 0;
    const name = plan?.name ?? "Free";

    // 3. Read balance from view
    const { data: bal } = await supabase
      .from("v_credit_balance")
      .select("balance")
      .eq("user_id", userId)
      .maybeSingle();
    const remaining = Math.max(0, Math.floor(Number(bal?.balance ?? 0)));
    const used = Math.max(0, included - remaining);

    const periodEnd = sub.current_period_end ? new Date(sub.current_period_end) : null;
    const daysToReset = periodEnd
      ? Math.max(0, Math.ceil((periodEnd.getTime() - Date.now()) / 86_400_000))
      : 0;

    return {
      name,
      included,
      used,
      remaining,
      resetDate: periodEnd ? fmtMonthDay(periodEnd) : "—",
      daysToReset,
    };
  });

export type PlanRow = {
  id: string;
  tier: string;
  interval: "monthly" | "yearly";
  name: string;
  priceUsdCents: number;
  priceInrCents: number;
  monthlyCredits: number;
  features: string[];
  displayOrder: number;
};

export const listPlans = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PlanRow[]> => {
    const { supabase } = context;
    const { data } = await supabase
      .from("plans")
      .select(
        "id, tier, interval, name, price_usd_cents, price_inr_cents, monthly_credits, features, display_order, active",
      )
      .eq("active", true)
      .order("display_order", { ascending: true });

    return (data ?? []).map((p) => ({
      id: String(p.id),
      tier: String(p.tier),
      interval: (p.interval as "monthly" | "yearly") ?? "monthly",
      name: String(p.name),
      priceUsdCents: Number(p.price_usd_cents ?? 0),
      priceInrCents: Number(p.price_inr_cents ?? 0),
      monthlyCredits: Number(p.monthly_credits ?? 0),
      features: Array.isArray(p.features)
        ? (p.features as unknown[]).map((f) => String(f))
        : [],
      displayOrder: Number(p.display_order ?? 0),
    }));
  });
