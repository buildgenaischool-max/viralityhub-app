import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SETUP_GATE_FLAG } from "@/routes/_app";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronDown, Info, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { getSetup, saveSetup } from "@/rpc/setup.functions";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

import { PriorityBadge } from "@/components/setup/PriorityBadge";
import { ExampleChips } from "@/components/setup/ExampleChips";
import { SpeakingStylePresets } from "@/components/setup/SpeakingStylePresets";
import { InputList, PillList } from "@/components/setup/DynamicList";
import { SubredditDiscoveryDialog } from "@/components/setup/SubredditDiscoveryDialog";
import { PastScriptsModal } from "@/components/setup/PastScriptsModal";
import { PastScriptsSection } from "@/components/setup/PastScriptsSection";
import { ProfileStrengthBar } from "@/components/setup/ProfileStrengthBar";
import { CostEstimatorBar } from "@/components/setup/CostEstimatorBar";

import {
  AUDIENCE_EXAMPLES,
  AVOID_EXAMPLES,
  KEYWORD_EXAMPLES,
  NICHE_EXAMPLES,
  SIGNATURE_EXAMPLES,
  STARTER_PACK,
  type ContentGoalKey,
  type Platform,
  type SetupForm,
  type SpeakingStyleKey,
} from "@/data/setup";
import { useSetupForm } from "@/hooks/use-setup-form";
import { cn } from "@/lib/utils";

const setupQueryOptions = {
  queryKey: ["setup"] as const,
  queryFn: () => getSetup(),
  staleTime: 60_000,
  // Auth lives in localStorage, so the setup query can only run client-side.
  // SSR has no bearer token and the server middleware would reject the call.
  enabled: typeof window !== "undefined",
};

export const Route = createFileRoute("/_app/setup")({
  head: () => ({
    meta: [
      { title: "Setup — ViralityHub" },
      {
        name: "description",
        content:
          "Configure your creative profile, competitor sources, and run cadence so ViralityHub can generate reels that match your voice.",
      },
      { property: "og:title", content: "Setup — ViralityHub" },
    ],
  }),
  component: SetupPage,
});

const CONTENT_GOALS: { key: ContentGoalKey; label: string }[] = [
  { key: "grow-audience", label: "Grow audience" },
  { key: "sell-product", label: "Sell course / digital product" },
  { key: "get-clients", label: "Get clients" },
  { key: "build-personal-brand", label: "Build personal brand" },
  { key: "drive-newsletter", label: "Drive newsletter signups" },
  { key: "other", label: "Other" },
];

const PLATFORMS: { key: Platform; label: string }[] = [
  { key: "instagram-reels", label: "Instagram Reels" },
  { key: "youtube-shorts", label: "YouTube Shorts" },
  { key: "tiktok", label: "TikTok" },
];

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function SetupPage() {
  const { data, isLoading, error } = useQuery(setupQueryOptions);

  if (isLoading || !data) {
    return <SetupPageLoading message={error ? "Couldn't load your setup — retrying…" : undefined} />;
  }

  return <SetupPageInner initial={data} />;
}

function SetupPageLoading({ message }: { message?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-6 text-center">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-brand-pink border-t-transparent" />
      <p className="text-sm text-ink-soft">{message ?? "Loading your setup…"}</p>
    </div>
  );
}

function SetupPageInner({
  initial,
}: {
  initial: { form: SetupForm; hasSaved: boolean };
}) {
  const navigate = useNavigate();

  const {
    form,
    update,
    patch,
    save,
    saving,
    percent,
    tier,
    cost,
    missing,
    validationErrors,
    canSave,
    isFirstTime,
    dirty,
  } = useSetupForm({
    initialForm: initial.form,
    initialHasSaved: initial.hasSaved,
    onSave: async (f) => {
      const res = await saveSetup({ data: { form: f } });
      if (!res.ok) throw new Error(res.error);
    },
  });

  const [pastScriptsOpen, setPastScriptsOpen] = useState(false);
  const [subredditOpen, setSubredditOpen] = useState(false);
  const [twitterOpen, setTwitterOpen] = useState(form.twitterKeywordsEnabled);
  const [showStarterPack, setShowStarterPack] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.sessionStorage.getItem(SETUP_GATE_FLAG) === "1") {
      window.sessionStorage.removeItem(SETUP_GATE_FLAG);
      toast.info("Finish your setup first", {
        description:
          "Tell us about your niche, audience, and competitors so we can write reels in your voice.",
      });
    }
  }, []);

  // Per-field error lookup, derived from flat validationErrors list.
  const igCreatorErrors = form.igCreators.map((_, idx) => {
    const e = validationErrors.find(
      (v) => v.field === "igCreators" && v.index === idx,
    );
    return e?.message ?? null;
  });
  const subredditErrors = validationErrors.filter(
    (v) => v.field === "subreddits",
  );
  const twitterKeywordErrors = validationErrors.filter(
    (v) => v.field === "twitterKeywords",
  );

  const handleSave = async () => {
    if (!canSave || saving) return;
    try {
      await save();
      toast.success("Setup saved!", {
        description: "Your creative profile is locked in.",
      });
      navigate({ to: "/today" });
    } catch (err) {
      toast.error("Couldn't save", {
        description: err instanceof Error ? err.message : "Try again.",
      });
    }
  };

  const handleCancel = () => {
    if (dirty) {
      const ok = window.confirm("Discard unsaved changes?");
      if (!ok) return;
    }
    navigate({ to: "/today" });
  };

  const togglePlatform = (key: Platform, on: boolean) => {
    const set = new Set(form.platform);
    if (on) set.add(key);
    else set.delete(key);
    update("platform", Array.from(set));
  };

  const appendAvoid = (chip: string) => {
    const cur = form.avoidList.trim();
    update("avoidList", cur ? `${cur}, ${chip}` : chip);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <ProfileStrengthBar percent={percent} tier={tier} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-6 lg:px-8">
        {/* Page header */}
        <div className="mb-5">
          <button
            type="button"
            onClick={handleCancel}
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </button>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Setup</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Tell us about your style and who you're studying. ViralityHub uses this to scrape
            competitors and write reels that sound like you.
          </p>
        </div>

        {/* Starter pack banner — first time only */}
        {isFirstTime && showStarterPack && (
          <div
            className="mb-5 flex items-start gap-3 rounded-2xl border border-brand-pink/30 p-4 shadow-soft"
            style={{ backgroundImage: "var(--gradient-brand-soft)" }}
          >
            <span className="text-2xl">👋</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">
                First time here?
              </p>
              <p className="mt-0.5 text-xs text-ink-soft">
                Try the <span className="font-semibold text-foreground">Casual Hinglish + AI Niche</span>{" "}
                starter pack — autofills everything for a quick test run.
              </p>
            </div>
            <Button
              size="sm"
              className="gradient-brand text-white hover:opacity-90"
              onClick={() => {
                patch(STARTER_PACK);
                setShowStarterPack(false);
                toast.success("Starter pack applied");
              }}
            >
              <Sparkles className="h-3.5 w-3.5" /> Apply preset
            </Button>
          </div>
        )}

        {/* ① Creator Profile */}
        <Section number={1} title="Creator Profile">
          <Field label="Niche / Topic" badge="required">
            <Input
              value={form.niche}
              placeholder="e.g. AI tools for creators"
              onChange={(e) => update("niche", e.target.value)}
            />
            <ExampleChips
              examples={NICHE_EXAMPLES}
              onPick={(v) => update("niche", v)}
              className="mt-2"
            />
          </Field>

          <Field label="Target Audience" badge="required">
            <Input
              value={form.audience}
              placeholder="Who are you talking to?"
              onChange={(e) => update("audience", e.target.value)}
            />
            <ExampleChips
              examples={AUDIENCE_EXAMPLES}
              onPick={(v) => update("audience", v)}
              className="mt-2"
            />
          </Field>

          <Field label="Speaking Style" badge="required">
            <SpeakingStylePresets
              selected={form.speakingStyleKey as SpeakingStyleKey | ""}
              onSelect={(key, text) =>
                patch({ speakingStyleKey: key, speakingStyle: text })
              }
            />
            <Textarea
              rows={4}
              className="mt-2.5"
              value={form.speakingStyle}
              placeholder="Pick a preset above, or describe your style in your own words."
              onChange={(e) => update("speakingStyle", e.target.value)}
            />
          </Field>

          <Field label="Content Goal" badge="required">
            <RadioGroup
              value={form.contentGoal}
              onValueChange={(v) => update("contentGoal", v as ContentGoalKey)}
              className="grid gap-2 sm:grid-cols-2"
            >
              {CONTENT_GOALS.map((g) => (
                <label
                  key={g.key}
                  htmlFor={`goal-${g.key}`}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-sm transition-colors",
                    form.contentGoal === g.key
                      ? "border-brand-pink bg-brand-pink/5"
                      : "border-border bg-surface hover:bg-muted/50",
                  )}
                >
                  <RadioGroupItem id={`goal-${g.key}`} value={g.key} />
                  <span className="text-foreground">{g.label}</span>
                </label>
              ))}
            </RadioGroup>
            {form.contentGoal === "other" && (
              <Input
                className="mt-2"
                value={form.contentGoalOther}
                placeholder="Describe your goal…"
                onChange={(e) => update("contentGoalOther", e.target.value)}
              />
            )}
          </Field>

          <Field label="Past scripts / captions" badge="recommended">
            <PastScriptsSection
              values={form.pastScripts}
              onChange={(v) => update("pastScripts", v)}
            />
            <button
              type="button"
              onClick={() => setPastScriptsOpen(true)}
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-brand-pink hover:underline"
            >
              💡 Show me what to paste
            </button>
            <Helper>Skipping this works, but tone matching will be generic.</Helper>
          </Field>

          <Field label="Never want to sound like" badge="optional">
            <Textarea
              rows={3}
              value={form.avoidList}
              placeholder="e.g. Too salesy, fake hype, corporate"
              onChange={(e) => update("avoidList", e.target.value)}
            />
            <ExampleChips examples={AVOID_EXAMPLES} onPick={appendAvoid} className="mt-2" />
          </Field>

          <Field label="Signature style" badge="optional">
            <Input
              value={form.signatureStyle}
              placeholder="A move you always make in your reels"
              onChange={(e) => update("signatureStyle", e.target.value)}
            />
            <ExampleChips
              examples={SIGNATURE_EXAMPLES}
              onPick={(v) => update("signatureStyle", v)}
              className="mt-2"
            />
          </Field>

          <Field label="Platform Focus" badge="required">
            <div className="grid gap-2 sm:grid-cols-3">
              {PLATFORMS.map((p) => {
                const active = form.platform.includes(p.key);
                return (
                  <label
                    key={p.key}
                    htmlFor={`pf-${p.key}`}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-sm transition-colors",
                      active
                        ? "border-brand-pink bg-brand-pink/5"
                        : "border-border bg-surface hover:bg-muted/50",
                    )}
                  >
                    <Checkbox
                      id={`pf-${p.key}`}
                      checked={active}
                      onCheckedChange={(c) => togglePlatform(p.key, !!c)}
                    />
                    <span className="text-foreground">{p.label}</span>
                  </label>
                );
              })}
            </div>
          </Field>
        </Section>

        {/* ② Competitor Sources */}
        <Section number={2} title="Competitor Sources">
          <Field
            label="Instagram Creators"
            badge="required"
            headerRight={
              <div className="flex items-center gap-2 text-xs text-ink-soft">
                <span>Reels per creator:</span>
                <Select
                  value={String(form.reelsPerCreator)}
                  onValueChange={(v) =>
                    update("reelsPerCreator", Number(v) as 5 | 10 | 15)
                  }
                >
                  <SelectTrigger className="h-7 w-16 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="15">15</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            }
          >
            <InputList
              values={form.igCreators}
              onChange={(v) => update("igCreators", v)}
              placeholder="https://instagram.com/handle"
              addLabel="Add profile URL"
              errors={igCreatorErrors}
            />
            <Helper>3 creators recommended for cross-pattern detection.</Helper>
            {form.igCreators.filter((u) => u.trim()).length > 0 &&
              form.igCreators.filter((u) => u.trim()).length < 3 && (
                <p className="mt-1.5 text-xs font-medium text-brand-orange">
                  💡 Adding more creators improves cross-pattern detection.
                </p>
              )}
          </Field>

          <Field
            label="Topics / Keywords"
            badge="required"
            sublabel="(used for Reddit + Twitter)"
          >
            <ExampleChips
              examples={KEYWORD_EXAMPLES}
              onPick={(v) => {
                if (form.keywords.includes(v)) return;
                update("keywords", [...form.keywords, v]);
              }}
              className="mb-2"
            />
            <PillList
              values={form.keywords}
              onChange={(v) => update("keywords", v)}
              placeholder="Type a keyword and press Enter"
              addLabel="Add keyword"
            />
            <Helper>Same keywords used for both Reddit and Twitter.</Helper>

            {form.keywords.length > 0 && !twitterOpen && (
              <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-700">
                🐦 Twitter is on — using the keywords above
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                const next = !twitterOpen;
                setTwitterOpen(next);
                update("twitterKeywordsEnabled", next);
              }}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink-soft hover:text-foreground"
            >
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", twitterOpen && "rotate-180")} />
              Use different keywords for Twitter (optional)
            </button>
            {twitterOpen && (
              <div className="mt-2 rounded-lg border border-border bg-muted/40 p-3">
                <p className="mb-2 text-xs font-semibold text-foreground">
                  🐦 Twitter-specific keywords{" "}
                  <span className="font-normal text-ink-soft">(overrides the keywords above — Twitter only)</span>
                </p>
                <PillList
                  values={form.twitterKeywords}
                  onChange={(v) => update("twitterKeywords", v)}
                  placeholder="Twitter keyword"
                  addLabel="Add"
                />
                {twitterKeywordErrors.length > 0 && (
                  <ul className="mt-2 space-y-0.5">
                    {twitterKeywordErrors.map((e) => (
                      <li
                        key={`tw-${e.index}`}
                        className="text-xs font-medium text-destructive"
                      >
                        "{e.value}" — {e.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Field>

          <Field label="Reddit Subreddits" badge="optional">
            {form.subreddits.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {form.subreddits.map((s) => {
                  const hasErr = subredditErrors.some((e) => e.value === s);
                  return (
                    <span
                      key={s}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium text-foreground",
                        hasErr
                          ? "border-destructive bg-destructive/5"
                          : "border-brand-purple/30 bg-brand-purple/5",
                      )}
                    >
                      r/{s}
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            "subreddits",
                            form.subreddits.filter((x) => x !== s),
                          )
                        }
                        className="text-ink-soft hover:text-destructive"
                        aria-label={`Remove r/${s}`}
                      >
                        ✕
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
            {subredditErrors.length > 0 && (
              <ul className="mb-2 space-y-0.5">
                {subredditErrors.map((e) => (
                  <li
                    key={`sr-${e.index}`}
                    className="text-xs font-medium text-destructive"
                  >
                    r/{e.value} — {e.message}
                  </li>
                ))}
              </ul>
            )}
            <Button
              type="button"
              onClick={() => setSubredditOpen(true)}
              className="gradient-brand gap-1.5 text-white hover:opacity-90"
            >
              <Search className="h-4 w-4" />
              Find subreddits from my keywords
            </Button>
            <Helper>
              Discover subreddits where your keywords are actively discussed. You'll pick which to include.
            </Helper>
          </Field>
        </Section>

        {/* ③ Run Preferences */}
        <Section number={3} title="Run Preferences">
          <Field label="Cadence" badge="required">
            <Select
              value={form.cadence}
              onValueChange={(v) => update("cadence", v as typeof form.cadence)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field label="Auto-run" badge="optional">
            <div className="flex items-center gap-2">
              <Checkbox
                id="autorun"
                checked={form.autoRunEnabled}
                onCheckedChange={(c) => update("autoRunEnabled", !!c)}
              />
              <label htmlFor="autorun" className="text-sm text-foreground">
                Run automatically every
              </label>

              {form.cadence === "weekly" && (
                <Select
                  value={form.autoRunDay}
                  onValueChange={(v) => update("autoRunDay", v)}
                  disabled={!form.autoRunEnabled}
                >
                  <SelectTrigger className="h-8 w-32 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {WEEKDAYS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {form.cadence === "monthly" && (
                <Select
                  value={String(form.autoRunDate)}
                  onValueChange={(v) => update("autoRunDate", Number(v))}
                  disabled={!form.autoRunEnabled}
                >
                  <SelectTrigger className="h-8 w-24 text-xs">
                    <SelectValue placeholder="Date" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 5, 10, 15, 20, 25, 28].map((d) => (
                      <SelectItem key={d} value={String(d)}>
                        {ordinal(d)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <span className="text-sm text-foreground">at</span>

              <Input
                type="time"
                value={form.autoRunTime}
                onChange={(e) => update("autoRunTime", e.target.value)}
                disabled={!form.autoRunEnabled}
                className="h-8 w-28 text-xs"
              />
            </div>
          </Field>
        </Section>

        {/* ④ Email Digest */}
        <Section number={4} title="Email Digest" subtitle="📧 Skip the dashboard — read your reel of the day from your inbox.">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Email me the analysis when each run completes
              </p>
              <p className="text-xs text-ink-soft">Optional — turn on and we'll send a summary.</p>
            </div>
            <Switch
              checked={form.emailDigestEnabled}
              onCheckedChange={(c) => update("emailDigestEnabled", c)}
            />
          </div>

          {form.emailDigestEnabled && (
            <div className="mt-3 space-y-3 rounded-2xl border border-border bg-muted/30 p-4">
              <Field label="Send to" badge="optional">
                <Input
                  type="email"
                  value={form.digestEmail}
                  placeholder="you@example.com"
                  onChange={(e) => update("digestEmail", e.target.value)}
                />
              </Field>

              <Field label="What to include" badge="optional">
                <RadioGroup
                  value={form.digestInclude}
                  onValueChange={(v) => update("digestInclude", v as typeof form.digestInclude)}
                  className="space-y-1.5"
                >
                  {[
                    { key: "full", label: "Full report (hooks + script + B-roll + caption)" },
                    { key: "hooks-caption", label: "Just the hooks + caption" },
                    { key: "summary", label: "Summary only (top topics, no script)" },
                  ].map((o) => (
                    <label key={o.key} className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                      <RadioGroupItem value={o.key} />
                      {o.label}
                    </label>
                  ))}
                </RadioGroup>
              </Field>

              <Field label="Send time" badge="optional">
                <Input
                  type="time"
                  value={form.digestTime}
                  onChange={(e) => update("digestTime", e.target.value)}
                  className="w-32"
                />
              </Field>

              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.success("Test email queued", { description: "We'll send a sample to your address." })}
              >
                Send test email
              </Button>
            </div>
          )}
        </Section>

        {/* Footer actions */}
        <div className="mt-8 flex items-center justify-end gap-2 pb-4">
          <Button variant="ghost" onClick={handleCancel}>
            Cancel
          </Button>

          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className={cn(!canSave && "cursor-not-allowed")}>
                  <Button
                    onClick={handleSave}
                    disabled={!canSave || saving}
                    className="gradient-brand text-white hover:opacity-90 disabled:opacity-50"
                  >
                    Save Setup
                  </Button>
                </span>
              </TooltipTrigger>
              {!canSave && (
                <TooltipContent>
                  {missing.length > 0 && (
                    <>
                      <p className="text-xs font-semibold">Missing required fields:</p>
                      <ul className="mt-0.5 list-disc pl-4 text-xs">
                        {missing.map((m) => (
                          <li key={m}>{m}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  {validationErrors.length > 0 && (
                    <>
                      <p
                        className={cn(
                          "text-xs font-semibold",
                          missing.length > 0 && "mt-1.5",
                        )}
                      >
                        Fix invalid entries:
                      </p>
                      <ul className="mt-0.5 list-disc pl-4 text-xs">
                        {validationErrors.map((e) => (
                          <li key={`${e.field}-${e.index}`}>
                            {e.field === "igCreators"
                              ? "Instagram"
                              : e.field === "subreddits"
                                ? "Subreddit"
                                : "Twitter"}
                            : "{e.value}" — {e.message}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </main>

      <CostEstimatorBar cost={cost} />

      <PastScriptsModal open={pastScriptsOpen} onOpenChange={setPastScriptsOpen} />
      <SubredditDiscoveryDialog
        open={subredditOpen}
        onOpenChange={setSubredditOpen}
        existing={form.subreddits}
        niche={form.niche}
        keywords={form.keywords}
        onSave={(items) => {
          const seen = new Set<string>();
          const deduped: string[] = [];
          for (const it of items) {
            const key = it.toLowerCase();
            if (!seen.has(key)) {
              seen.add(key);
              deduped.push(it);
            }
          }
          update("subreddits", deduped);
        }}
      />
    </div>
  );
}

function Section({
  number,
  title,
  subtitle,
  children,
}: {
  number: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <Card className="mb-5 border border-border bg-surface p-5 shadow-soft">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center gap-3 text-left"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full gradient-brand text-sm font-bold text-white shadow-soft">
              {number}
            </span>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold tracking-tight text-foreground">{title}</h2>
              {subtitle && <p className="text-xs text-ink-soft">{subtitle}</p>}
            </div>
            <ChevronDown
              className={cn(
                "h-5 w-5 shrink-0 text-ink-soft transition-transform duration-200",
                open && "rotate-180",
              )}
            />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="mt-4 border-t border-border pt-6">
            <div className="space-y-7">{children}</div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

function Field({
  label,
  badge,
  sublabel,
  headerRight,
  children,
}: {
  label: string;
  badge: "required" | "recommended" | "optional";
  sublabel?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-foreground">{label}</label>
          {sublabel && <span className="text-xs text-ink-soft">{sublabel}</span>}
          <PriorityBadge variant={badge} />
        </div>
        {headerRight}
      </div>
      {children}
    </div>
  );
}

function Helper({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-1.5 inline-flex items-start gap-1 text-xs text-ink-soft">
      <Info className="mt-0.5 h-3 w-3 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}


