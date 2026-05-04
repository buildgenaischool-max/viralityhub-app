import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { TopHeaderBar } from "@/components/today/TopHeaderBar";
import { DevStateSwitcher } from "@/components/today/DevStateSwitcher";
import { EmptyHero } from "@/components/today/hero/EmptyHero";
import { RunningHero } from "@/components/today/hero/RunningHero";
import { ReadyHero } from "@/components/today/hero/ReadyHero";
import { ViewingPastHero } from "@/components/today/hero/ViewingPastHero";
import { FailedHero } from "@/components/today/hero/FailedHero";
import { ScriptOutputTabs } from "@/components/today/ScriptOutputTabs";
import { BulkActions } from "@/components/today/BulkActions";
import { CompetitorSignals } from "@/components/today/CompetitorSignals";
import { HistoryList } from "@/components/today/HistoryList";
import { CompareVersionsModal } from "@/components/today/modals/CompareVersionsModal";
import { ConfirmRunModal } from "@/components/today/modals/ConfirmRunModal";
import { ConfirmGenerateModal } from "@/components/today/modals/ConfirmGenerateModal";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  type HistoryEntry,
  type PageState,
  type RegenAngleKey,
  type Topic,
  type Version,
  angleToSourceLabel,
  pageStateFromRun,
  topicToTodayTopic,
  PIPELINE_STEP_LABELS,
  REGEN_VERSION_COST,
} from "@/data/today";
import {
  useTodayRunQuery,
  useHistoryQuery,
  useCreateRunMutation,
  useRunPipelineMutation,
  useRetryRunMutation,
  useRegenerateScriptMutation,
  useToggleFavoriteMutation,
} from "@/data/runs";

export const Route = createFileRoute("/_app/today")({
  head: () => ({
    meta: [
      { title: "Today — ViralityHub" },
      {
        name: "description",
        content:
          "Your AI-generated reel script for today. Copy, regenerate, and compare versions without re-running research.",
      },
      { property: "og:title", content: "Today — ViralityHub" },
      {
        property: "og:description",
        content:
          "AI-generated reel script for today, with regen, version compare, and competitor signals.",
      },
    ],
  }),
  component: TodayPage,
});

function fmtTimeShort(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "";
  }
}

function nextRunLabel(): string {
  const now = new Date();
  const next = new Date(now);
  next.setDate(now.getDate() + 1);
  next.setHours(9, 0, 0, 0);
  return next.toLocaleString("en-US", {
    weekday: "short",
    hour: "numeric",
    hour12: true,
  });
}

function TodayPage() {
  const qc = useQueryClient();

  // ── Live data ──────────────────────────────────────────────
  const [viewingRunId, setViewingRunId] = useState<string | null>(null);
  const todayQuery = useTodayRunQuery(viewingRunId ?? undefined);
  const historyQuery = useHistoryQuery({
    excludeRunId: todayQuery.data?.runId,
    limit: 10,
  });
  const createRun = useCreateRunMutation();
  const runPipeline = useRunPipelineMutation();
  const retryRun = useRetryRunMutation();
  const regenerate = useRegenerateScriptMutation();
  const toggleFavorite = useToggleFavoriteMutation();

  const run = todayQuery.data ?? null;

  // ── Page-state machine: derive from run, allow dev override ─
  const derivedState = pageStateFromRun(run);
  const [stateOverride, setStateOverride] = useState<PageState | null>(null);
  const pageState: PageState = stateOverride ?? derivedState;

  // ── Topic + version selection ──────────────────────────────
  const sortedTopics = useMemo<Topic[]>(() => {
    const t = run?.topics ?? [];
    return t.slice().sort((a, b) => a.rank - b.rank);
  }, [run?.topics]);

  const todayTopics = useMemo(
    () => sortedTopics.map((t) => topicToTodayTopic(t, angleToSourceLabel(t.angle, t.rank))),
    [sortedTopics],
  );

  const defaultTopicId = useMemo(() => {
    if (!run) return null;
    const sel = sortedTopics.find((t) => t.id === run.selectedTopicId);
    if (sel) return sel.id;
    return sortedTopics[0]?.id ?? null;
  }, [run, sortedTopics]);

  const [currentTopicId, setCurrentTopicId] = useState<string | null>(null);
  useEffect(() => {
    if (!currentTopicId && defaultTopicId) setCurrentTopicId(defaultTopicId);
  }, [currentTopicId, defaultTopicId]);

  const currentTopic = useMemo(
    () => sortedTopics.find((t) => t.id === currentTopicId) ?? sortedTopics[0] ?? null,
    [sortedTopics, currentTopicId],
  );

  const versionsForCurrentTopic = useMemo<Version[]>(
    () => currentTopic?.versions ?? [],
    [currentTopic],
  );

  const [activeVersionId, setActiveVersionId] = useState<string | null>(null);
  useEffect(() => {
    if (versionsForCurrentTopic.length === 0) {
      if (activeVersionId !== null) setActiveVersionId(null);
      return;
    }
    if (!versionsForCurrentTopic.find((v) => v.id === activeVersionId)) {
      const current = versionsForCurrentTopic.find((v) => v.isCurrent);
      setActiveVersionId(current?.id ?? versionsForCurrentTopic[0].id);
    }
  }, [versionsForCurrentTopic, activeVersionId]);

  const activeVersion: Version | null = useMemo(
    () =>
      versionsForCurrentTopic.find((v) => v.id === activeVersionId) ??
      versionsForCurrentTopic[0] ??
      null,
    [versionsForCurrentTopic, activeVersionId],
  );

  const favoriteVersionId = versionsForCurrentTopic.find((v) => v.isFavorite)?.id ?? null;

  // ── Modals + UI state ──────────────────────────────────────
  const [signalsExpanded, setSignalsExpanded] = useState(false);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [confirmRunModalOpen, setConfirmRunModalOpen] = useState(false);
  const [confirmNewVersionOpen, setConfirmNewVersionOpen] = useState(false);
  const [pendingTopicId, setPendingTopicId] = useState<string | null>(null);
  const [viewingPastEntry, setViewingPastEntry] = useState<HistoryEntry | null>(null);

  // ── Running-state elapsed timer ────────────────────────────
  // The timer ticks while the pipeline is in flight. When the run is actually
  // finished (real status === ready/failed, or the dev switcher forces the
  // "running" view onto an already-completed run), freeze it at the final
  // duration instead of letting it climb forever.
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (pageState !== "running" || !run) {
      setElapsed(0);
      return;
    }
    const startMs = run.triggeredAt ? new Date(run.triggeredAt).getTime() : Date.now();
    const finishedMs = run.finishedAt ? new Date(run.finishedAt).getTime() : null;
    if (finishedMs) {
      setElapsed(Math.max(0, Math.floor((finishedMs - startMs) / 1000)));
      return;
    }
    const update = () => setElapsed(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [pageState, run]);

  // ── Failed step label for FailedHero ───────────────────────
  const failedStep = run?.steps.find((s) => s.status === "failed");
  const failedStepLabel = failedStep
    ? (PIPELINE_STEP_LABELS[failedStep.step] ?? failedStep.step)
    : "Pipeline";

  const isReadOnly = pageState === "viewing_past";
  const showCardsAndPanels =
    (pageState === "ready" || pageState === "viewing_past") && !!activeVersion;
  const isViewingPast = !!viewingRunId;

  // ── Handlers ───────────────────────────────────────────────
  const handleStartRun = async () => {
    try {
      const { runId } = await createRun.mutateAsync();
      toast.success("Research started", {
        description: "Watch the pipeline below — this takes ~5–8 minutes.",
      });
      // Fire-and-forget: server-side runs synchronously but we don't block UI.
      runPipeline.mutate(runId);
      qc.invalidateQueries({ queryKey: ["today"] });
    } catch (e: unknown) {
      toast.error(`Start failed: ${(e as Error).message}`);
    }
  };

  const handleConfirmRun = () => {
    setConfirmRunModalOpen(false);
    handleStartRun();
  };

  const handleSwitchTopic = (id: string) => setCurrentTopicId(id);

  // Topic switcher in ReadyHero — when the clicked topic has no version yet,
  // confirm before spending credits to generate one.
  const handleGenerateTopic = (id: string) => {
    if (!run) return;
    setPendingTopicId(id);
  };

  const confirmGenerateTopic = async () => {
    if (!run || !pendingTopicId) return;
    const id = pendingTopicId;
    const sortedByRank = sortedTopics;
    const winningId = run.selectedTopicId ?? sortedByRank[0]?.id;
    let angle: RegenAngleKey = "winning";
    if (id !== winningId) {
      const altRanks = sortedByRank.filter((t) => t.id !== winningId).map((t) => t.id);
      const altIdx = altRanks.indexOf(id);
      if (altIdx >= 0 && altIdx < 3) angle = `alt_${altIdx + 1}` as RegenAngleKey;
    }
    setCurrentTopicId(id);
    try {
      await regenerate.mutateAsync({ runId: run.runId, angle });
      toast.success("New topic script ready");
      setPendingTopicId(null);
    } catch (e: unknown) {
      toast.error(`Generate failed: ${(e as Error).message}`);
      setPendingTopicId(null);
    }
  };

  const handleGenerateNewVersion = async (angle: RegenAngleKey = "winning", feedback = "") => {
    if (!run) return;
    try {
      await regenerate.mutateAsync({
        runId: run.runId,
        angle,
        feedback: feedback || undefined,
      });
      toast.success("New version ready");
    } catch (e: unknown) {
      toast.error(`Regenerate failed: ${(e as Error).message}`);
    }
  };

  const confirmNewVersion = async () => {
    await handleGenerateNewVersion("winning", "");
    setConfirmNewVersionOpen(false);
  };

  const handleSetFavorite = (versionId: string) => {
    if (!run) return;
    toggleFavorite.mutate({ runId: run.runId, versionId });
  };

  const handleRetry = () => {
    if (!run) return;
    retryRun.mutate(run.runId);
  };


  // ── Render ─────────────────────────────────────────────────

  const showLoading = todayQuery.isLoading;
  const ranAtLabel = run?.triggeredAt ? fmtTimeShort(run.triggeredAt) : null;
  const costLabel = activeVersion ? activeVersion.cost : null;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <TopHeaderBar />
      <DevStateSwitcher value={pageState} onChange={(s) => setStateOverride(s)} />

      <div className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-5 py-6 lg:px-8">
        {showLoading && (
          <Card className="border border-border bg-surface p-6 text-center text-sm text-ink-soft shadow-soft">
            Loading today's run…
          </Card>
        )}

        {/* Hero */}
        {!showLoading && pageState === "empty" && (
          <EmptyHero
            onStart={handleStartRun}
            starting={createRun.isPending || runPipeline.isPending}
          />
        )}
        {!showLoading && pageState === "running" && (
          <RunningHero elapsedSeconds={elapsed} steps={run?.steps ?? []} />
        )}
        {!showLoading && pageState === "ready" && (
          <ReadyHero
            onRunAgain={() => setConfirmRunModalOpen(true)}
            onEmailReport={() => {
              console.log({ action: "email_report" });
              toast.success("Email queued", {
                description: "We'll send today's report to your inbox.",
              });
            }}
            topics={todayTopics}
            currentTopicId={currentTopicId}
            onSwitchTopic={handleSwitchTopic}
            onGenerateTopic={handleGenerateTopic}
            ranAtLabel={ranAtLabel}
            costLabel={costLabel}
            nextRunLabel={nextRunLabel()}
          />
        )}
        {!showLoading && pageState === "viewing_past" && viewingPastEntry && (
          <ViewingPastHero
            entry={viewingPastEntry}
            onBack={() => {
              setViewingPastEntry(null);
              setViewingRunId(null);
              setStateOverride(null);
            }}
          />
        )}
        {!showLoading && pageState === "failed" && (
          <FailedHero
            failedStepLabel={failedStepLabel}
            errorMessage={failedStep?.errorMessage ?? run?.error ?? null}
            onRetry={handleRetry}
            retrying={retryRun.isPending}
          />
        )}
        {!showLoading && pageState === "no_history" && (
          <EmptyHero
            onStart={handleStartRun}
            starting={createRun.isPending || runPipeline.isPending}
          />
        )}

        {/* Today's Script — single grouped surface */}
        {showCardsAndPanels && activeVersion && (
          <section className="space-y-4">
            <ScriptOutputTabs
              versions={versionsForCurrentTopic}
              activeVersion={activeVersion}
              activeId={activeVersion.id}
              favoriteId={favoriteVersionId}
              onSelect={(id) => setActiveVersionId(id)}
              onSetFavorite={handleSetFavorite}
              onGenerateNew={() => setConfirmNewVersionOpen(true)}
              onCompare={() => setCompareModalOpen(true)}
              readOnly={isReadOnly}
            />
            <BulkActions version={activeVersion} />
          </section>
        )}

        {/* Read-only CTA */}
        {isReadOnly && (
          <Card
            className="border border-brand-pink/30 p-4 text-center shadow-soft"
            style={{ backgroundImage: "var(--gradient-brand-soft)" }}
          >
            <p className="text-sm text-foreground">💡 Want to riff on this one again?</p>
            <Button
              size="sm"
              className="mt-2 gradient-brand text-white hover:opacity-90"
              onClick={() => {
                setViewingPastEntry(null);
                setViewingRunId(null);
                setStateOverride(null);
                toast.success("Loaded latest run");
              }}
            >
              <Sparkles className="h-4 w-4" />
              Back to today
            </Button>
          </Card>
        )}

        {/* Competitor signals */}
        {showCardsAndPanels && run && (
          <CompetitorSignals
            open={signalsExpanded}
            onOpenChange={setSignalsExpanded}
            signals={run.signals}
            topicChart={run.topicChart}
          />
        )}

        {/* History */}
        <HistoryList
          entries={historyQuery.data?.entries ?? []}
          total={historyQuery.data?.total ?? 0}
          onView={(entry) => {
            setViewingPastEntry(entry);
            setViewingRunId(entry.id);
            setStateOverride("viewing_past");
            setCurrentTopicId(null);
            setActiveVersionId(null);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />

        {!isViewingPast && null}
      </div>

      {activeVersion && (
        <CompareVersionsModal
          open={compareModalOpen}
          onOpenChange={setCompareModalOpen}
          versions={versionsForCurrentTopic}
          initialLeftId={activeVersion.id}
          initialRightId={
            versionsForCurrentTopic.find((v) => v.id !== activeVersion.id)?.id ?? activeVersion.id
          }
          onSetFavorite={handleSetFavorite}
        />
      )}

      <ConfirmRunModal
        open={confirmRunModalOpen}
        onOpenChange={setConfirmRunModalOpen}
        onConfirm={handleConfirmRun}
      />

      <ConfirmGenerateModal
        open={confirmNewVersionOpen}
        onOpenChange={(o) => {
          if (!regenerate.isPending) setConfirmNewVersionOpen(o);
        }}
        title="Generate a new version?"
        description={
          <>
            Creates a new version of <strong>{currentTopic?.title ?? "this topic"}</strong> using
            the same research. Hooks, script, caption, and b-roll are all included.
          </>
        }
        cost={REGEN_VERSION_COST}
        confirmLabel="Generate version"
        onConfirm={confirmNewVersion}
        pending={regenerate.isPending}
      />

      <ConfirmGenerateModal
        open={!!pendingTopicId}
        onOpenChange={(o) => {
          if (!o && !regenerate.isPending) setPendingTopicId(null);
        }}
        title="Generate this topic?"
        description={
          <>
            Creates the first version of{" "}
            <strong>
              {sortedTopics.find((t) => t.id === pendingTopicId)?.title ?? "this topic"}
            </strong>
            , including hooks, script, caption, and b-roll. Uses the same research as the winning
            topic.
          </>
        }
        cost={REGEN_VERSION_COST}
        confirmLabel="Generate topic"
        onConfirm={confirmGenerateTopic}
        pending={regenerate.isPending}
      />
    </div>
  );
}
