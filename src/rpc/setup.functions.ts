import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  DEFAULT_FORM,
  computeScore,
  type SetupForm,
} from "@/data/setup";

// ────────────────────────────────────────────────────────────
// Load
// ────────────────────────────────────────────────────────────
export const getSetup = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ form: SetupForm; hasSaved: boolean }> => {
    const { supabase, userId } = context;

    const [{ data: setup }, { data: sources }, { data: pastRows }] =
      await Promise.all([
        supabase
          .from("creator_setup")
          .select("*")
          .eq("user_id", userId)
          .maybeSingle(),
        supabase
          .from("competitor_sources")
          .select("type, handle")
          .eq("user_id", userId)
          .eq("active", true),
        supabase
          .from("past_scripts")
          .select("body, position")
          .eq("user_id", userId)
          .order("position"),
      ]);

    if (!setup) {
      return { form: { ...DEFAULT_FORM }, hasSaved: false };
    }

    const meta = (setup.metadata ?? {}) as Record<string, unknown>;
    const igCreators = (sources ?? [])
      .filter((s) => s.type === "instagram_creator")
      .map((s) => s.handle);
    const keywords = (sources ?? [])
      .filter((s) => s.type === "keyword")
      .map((s) => s.handle);
    const subreddits = (sources ?? [])
      .filter((s) => s.type === "subreddit")
      .map((s) => s.handle);
    const twitterKeywords = (meta.twitterKeywords as string[] | undefined) ?? [];

    const form: SetupForm = {
      ...DEFAULT_FORM,
      niche: setup.niche ?? "",
      audience: setup.target_audience ?? "",
      speakingStyleKey:
        (meta.speakingStyleKey as SetupForm["speakingStyleKey"]) ?? "",
      speakingStyle: setup.speaking_style ?? "",
      contentGoal:
        (setup.content_goal as SetupForm["contentGoal"]) ?? "",
      contentGoalOther: (meta.contentGoalOther as string) ?? "",
      pastScripts: (pastRows ?? []).map((r) => r.body),
      avoidList: (meta.avoidList as string) ?? "",
      signatureStyle: (meta.signatureStyle as string) ?? "",
      platform:
        (meta.platform as SetupForm["platform"]) ?? DEFAULT_FORM.platform,

      igCreators: igCreators.length ? igCreators : [""],
      reelsPerCreator:
        (meta.reelsPerCreator as SetupForm["reelsPerCreator"]) ?? 10,
      keywords,
      twitterKeywordsEnabled:
        (meta.twitterKeywordsEnabled as boolean) ?? false,
      twitterKeywords,
      subreddits,

      cadence:
        (setup.posting_cadence as SetupForm["cadence"]) ??
        DEFAULT_FORM.cadence,
      autoRunEnabled: (meta.autoRunEnabled as boolean) ?? false,
      autoRunDay: (meta.autoRunDay as string) ?? DEFAULT_FORM.autoRunDay,
      autoRunDate: (meta.autoRunDate as number) ?? DEFAULT_FORM.autoRunDate,
      autoRunTime: (meta.autoRunTime as string) ?? DEFAULT_FORM.autoRunTime,

      emailDigestEnabled: (meta.emailDigestEnabled as boolean) ?? false,
      digestEmail: (meta.digestEmail as string) ?? "",
      digestInclude:
        (meta.digestInclude as SetupForm["digestInclude"]) ?? "full",
      digestTime: (meta.digestTime as string) ?? DEFAULT_FORM.digestTime,
    };

    return { form, hasSaved: true };
  });

// ────────────────────────────────────────────────────────────
// Completion gate (used by _app beforeLoad to redirect new users to /setup)
// ────────────────────────────────────────────────────────────
const MIN_STRENGTH_PCT = 30;

export const getSetupCompletion = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(
    async ({
      context,
    }): Promise<{ profileStrengthPct: number; hasMinimum: boolean }> => {
      const { supabase, userId } = context;
      const { data } = await supabase
        .from("creator_setup")
        .select("profile_strength_pct")
        .eq("user_id", userId)
        .maybeSingle();
      const profileStrengthPct = data?.profile_strength_pct ?? 0;
      return {
        profileStrengthPct,
        hasMinimum: profileStrengthPct >= MIN_STRENGTH_PCT,
      };
    },
  );

// ────────────────────────────────────────────────────────────
// Save
// ────────────────────────────────────────────────────────────
const SaveInput = z.object({ form: z.any() });

export const saveSetup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => SaveInput.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const form = data.form as SetupForm;
    const { percent } = computeScore(form);

    const metadata = {
      speakingStyleKey: form.speakingStyleKey,
      contentGoalOther: form.contentGoalOther,
      avoidList: form.avoidList,
      signatureStyle: form.signatureStyle,
      platform: form.platform,
      reelsPerCreator: form.reelsPerCreator,
      twitterKeywordsEnabled: form.twitterKeywordsEnabled,
      twitterKeywords: form.twitterKeywords,
      autoRunEnabled: form.autoRunEnabled,
      autoRunDay: form.autoRunDay,
      autoRunDate: form.autoRunDate,
      autoRunTime: form.autoRunTime,
      emailDigestEnabled: form.emailDigestEnabled,
      digestEmail: form.digestEmail,
      digestInclude: form.digestInclude,
      digestTime: form.digestTime,
    };

    const { error: setupErr } = await supabase
      .from("creator_setup")
      .upsert(
        {
          user_id: userId,
          niche: form.niche || null,
          target_audience: form.audience || null,
          speaking_style: form.speakingStyle || null,
          content_goal: form.contentGoal || null,
          posting_cadence: form.cadence || null,
          past_scripts_summary: form.pastScripts.filter((s) => s.trim()).join("\n\n") || null,
          profile_strength_pct: percent,
          metadata,
        },
        { onConflict: "user_id" },
      );
    if (setupErr) return { ok: false as const, error: setupErr.message };

    // Replace competitor sources (simple wipe + insert).
    await supabase.from("competitor_sources").delete().eq("user_id", userId);

    const rawRows: { user_id: string; type: string; handle: string }[] = [];
    for (const h of form.igCreators.map((s) => s.trim()).filter(Boolean)) {
      rawRows.push({ user_id: userId, type: "instagram_creator", handle: h });
    }
    for (const h of form.keywords.map((s) => s.trim()).filter(Boolean)) {
      rawRows.push({ user_id: userId, type: "keyword", handle: h });
    }
    for (const h of form.subreddits.map((s) => s.trim()).filter(Boolean)) {
      rawRows.push({ user_id: userId, type: "subreddit", handle: h });
    }

    // Dedupe by (type, lowercased handle) — the table's unique constraint is
    // (user_id, type, handle) and is case-sensitive in Postgres, but case
    // variants of the same handle would still create confusing duplicate rows
    // and trip downstream consumers. Keep first occurrence.
    const seen = new Set<string>();
    const rows = rawRows.filter((r) => {
      const key = `${r.type}::${r.handle.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    if (rows.length) {
      const { error: srcErr } = await supabase
        .from("competitor_sources")
        .insert(rows);
      if (srcErr) return { ok: false as const, error: srcErr.message };
    }

    // Replace past_scripts: one row per non-empty entry, position = array index.
    await supabase.from("past_scripts").delete().eq("user_id", userId);
    const scriptRows = form.pastScripts
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((body, idx) => ({ user_id: userId, body, position: idx }));
    if (scriptRows.length) {
      const { error: scriptErr } = await supabase
        .from("past_scripts")
        .insert(scriptRows);
      if (scriptErr) return { ok: false as const, error: scriptErr.message };
    }

    return { ok: true as const, percent };
  });

// ────────────────────────────────────────────────────────────
// Discover subreddits via Reddit's public search (no auth required).
// Aggregates results across niche + keywords, ranks by how many of the
// query terms each subreddit matched, then by subscriber count.
// ────────────────────────────────────────────────────────────

const SearchSubredditsInput = z.object({
  niche: z.string().default(""),
  keywords: z.array(z.string()).default([]),
  limit: z.number().int().min(1).max(25).default(10),
});

type RedditChild = {
  data?: {
    display_name?: string;
    subscribers?: number;
    over18?: boolean;
    subreddit_type?: string;
  };
};

function formatSubsCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

async function fetchSubredditMatches(
  query: string,
  limit: number,
): Promise<{ name: string; subs: number }[]> {
  const url =
    `https://www.reddit.com/subreddits/search.json` +
    `?q=${encodeURIComponent(query)}&limit=${limit}&include_over_18=off`;
  const res = await fetch(url, {
    headers: { "User-Agent": "viralityhub-setup/1.0 (subreddit discovery)" },
  });
  if (!res.ok) return [];
  const json = (await res.json()) as { data?: { children?: RedditChild[] } };
  const children = json?.data?.children ?? [];
  return children
    .map((c) => c.data)
    .filter(
      (d): d is NonNullable<RedditChild["data"]> =>
        !!d?.display_name &&
        d.subreddit_type === "public" &&
        d.over18 !== true,
    )
    .map((d) => ({ name: d.display_name as string, subs: d.subscribers ?? 0 }));
}

export const searchSubreddits = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i) => SearchSubredditsInput.parse(i))
  .handler(
    async ({
      data,
    }): Promise<{
      results: { name: string; subs: string; matches: number }[];
    }> => {
      const seen = new Set<string>();
      const queries: string[] = [];
      for (const raw of [data.niche, ...data.keywords]) {
        const q = raw.trim();
        const key = q.toLowerCase();
        if (q.length >= 2 && !seen.has(key)) {
          seen.add(key);
          queries.push(q);
        }
      }
      if (queries.length === 0) return { results: [] };

      const buckets = await Promise.all(
        queries.map((q) => fetchSubredditMatches(q, data.limit).catch(() => [])),
      );

      // Aggregate: dedupe by lowercased name, count how many queries matched each.
      const agg = new Map<string, { name: string; subs: number; matches: number }>();
      for (const bucket of buckets) {
        const seenInBucket = new Set<string>();
        for (const r of bucket) {
          const key = r.name.toLowerCase();
          if (seenInBucket.has(key)) continue;
          seenInBucket.add(key);
          const existing = agg.get(key);
          if (existing) {
            existing.matches += 1;
            if (r.subs > existing.subs) existing.subs = r.subs;
          } else {
            agg.set(key, { name: r.name, subs: r.subs, matches: 1 });
          }
        }
      }

      const ranked = Array.from(agg.values())
        .sort((a, b) => b.matches - a.matches || b.subs - a.subs)
        .slice(0, data.limit);

      return {
        results: ranked.map((r) => ({
          name: r.name,
          subs: formatSubsCount(r.subs),
          matches: r.matches,
        })),
      };
    },
  );
