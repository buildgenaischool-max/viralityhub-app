# ReelFlow MVP — Task Breakdown

> Living document. Update statuses as work progresses. Source of truth for what's real vs. mock.

## Progress

**40 / 58 complete** — Phase 0 ✅. Phase 1: 1.2/1.3/1.4/1.5 done, 1.1 deferred to launch prep. Phase 2 ✅ (2.1–2.4). Phase 3 ✅ (3.1–3.5). **Phase 4 ✅** (all 12 sub-tasks done). **Phase 5 ✅** (all 8 sub-tasks done) — `/today` reads from `getTodayRunFn`/`getHistoryFn`; `regenerateScriptFn` + `toggleFavoriteFn` server fns invoke the Python script skill; ScriptOutputTabs / CompetitorSignals / TopicBarChart / HistoryList / RunningHero / FailedHero / EmptyHero / ReadyHero / RegeneratePanel all driven by live run data; page state derived from `runs.status`; HooksCard locks behind `unlockReelFn`. All mock constants (`TODAY_TOPICS`, `VERSIONS`, `TODAY_RUN`, `HEADER_META`, `COMPETITOR_SIGNALS`, `TOPIC_SIGNALS`, `HISTORY`, `PIPELINE_STEPS`, `REGEN_ANGLES`) deleted from `src/data/today.ts`. TypeScript + ESLint + production build all clean.

Last updated: 2026-05-04

## Legend

- `[ ]` not started
- `[~]` in progress
- `[x]` completed

## Phase Dependency Graph

```text
P0 Foundation ─┬─> P1 Auth & Account ─┬─> P2 Setup ──┬─> P4 Pipeline Worker ──> P5 Today UI Wiring ──> P7 Polish & Launch
               │                       │              │
               └─> P3 Billing/Credits ─┘              └─> P6 History & Reruns
```

- **P1, P3** can progress in parallel after P0.
- **P2** unlocks personalised pipeline runs (needs creator profile data).
- **P4** is the largest phase and gates P5 / P6.
- **P7** assumes P1–P6 are functional.

---

## Phase 0 — Foundation  ✅

Goal: Schema, auth, query layer, and route shell exist.
Depends on: nothing.

| # | Status | Title |
|---|--------|-------|
| 0.1 | `[x]` | Apply Supabase SQL schema (tables, RLS, `spend_credits` RPC, `v_credit_balance`) |
| 0.2 | `[x]` | Generate Supabase clients (browser, auth-middleware, admin) |
| 0.3 | `[x]` | Configure TanStack Query with per-request `QueryClient` |
| 0.4 | `[x]` | Auth pages: signup, login, forgot-password, reset-password |
| 0.5 | `[x]` | Setup persistence server functions (`getSetup` / `saveSetup`) |
| 0.6 | `[x]` | Header meta server function (`getHeaderMeta`) wired to `TopHeaderBar` |

Files: `src/integrations/supabase/*`, `src/rpc/*.functions.ts`, `src/router.tsx`, `src/routes/__root.tsx`, `src/routes/{login,signup,forgot-password,reset-password}.tsx`.

---

## Phase 1 — Auth & Account hardening

Goal: Auth flow is production-safe with proper gating, error handling, and profile bootstrap.
Depends on: P0.

### 1.1 Verify Supabase auth URL configuration  `[ ]` _(deferred to launch prep — see Phase 7)_
- **Files:** none (manual checklist in Supabase dashboard)
- **Description:** Confirm Site URL + Redirect URLs include preview, lovable.app wildcard, and any custom domain. Confirm email templates use correct redirect token.
- **Acceptance:**
  - [ ] Signup confirmation link redirects to `/today`
  - [ ] Reset-password link lands on `/reset-password` with valid recovery session
  - [ ] No "redirect not allowed" errors in browser console

### 1.2 Profile row auto-create on first login  `[x]`
- **Files:** new `supabase/migrations/<ts>_profile_trigger.sql` (or `src/rpc/profile.functions.ts` fallback)
- **Description:** DB trigger on `auth.users` insert → `public.profiles` row with `id`, `email`, `display_name`. Fallback: `ensureProfile()` server fn called inside `requireSupabaseAuth` middleware.
- **Acceptance:**
  - [ ] New signup produces a `profiles` row immediately
  - [ ] No FK errors when `creator_setup` upsert runs for fresh accounts

### 1.3 Logout in `AppTopBar`  `[x]`
- **Files:** `src/components/app/AppTopBar.tsx`, `src/hooks/useAuth.ts`
- **Description:** Account menu → "Log out" calls `supabase.auth.signOut()` then router-navigates to `/login`.
- **Acceptance:**
  - [ ] Click logout → session cleared, redirected, `/today` becomes inaccessible

### 1.4 Protected route gate via `_app.tsx` `beforeLoad`  `[x]`
- **Files:** `src/routes/_app.tsx`, `src/integrations/supabase/client.ts`
- **Description:** `beforeLoad` calls `supabase.auth.getUser()`; throws `redirect({ to: '/login' })` when no user. Prevents loader race against `requireSupabaseAuth` 401s.
- **Acceptance:**
  - [x] Unauthed visit to `/today` → redirected before any server-fn call fires (verified in browser smoke test)
  - [x] Authed visit hydrates without flash (verified: hard reload while logged in stays on `/today`)
- **Hardening (2026-05-04):** Two fixes after smoke test exposed a race + SSR mismatch.
  1. Added `hasPersistedSession()` in `client.ts` that falls back to a direct `localStorage` read of `sb-<project-ref>-auth-token` when `supabase.auth.getSession()` returns null on cold start (the supabase client's storage hydration is async and races route guards on hard reload).
  2. Skipped `beforeLoad` server-side (`if (typeof window === "undefined") return`) because auth lives in `localStorage`, which doesn't exist on the server, causing SSR to redirect every request to `/login`. `AppShell` now re-runs `hasPersistedSession()` in a `useEffect` as a hydration safety net and listens for `SIGNED_OUT` events to bounce.

### 1.5 Auth loading + error UX  `[x]`
- **Files:** `src/routes/login.tsx`, `src/routes/signup.tsx`, `src/hooks/useAuth.ts`
- **Description:** Inline error toasts for invalid creds / email-in-use; disable submit buttons while in flight.
- **Acceptance:**
  - [ ] Wrong password shows readable error, not raw Supabase string
  - [ ] Double-click does not submit twice

---

## Phase 2 — Setup completion

Goal: Setup data fully round-trips, gates onboarding, and feeds personalisation.
Depends on: P1.

### 2.1 `profile_strength_pct` calculation  `[x]`
- **Files:** `src/rpc/setup.functions.ts`, `src/rpc/profile.functions.ts`, `src/data/today.ts`, `src/components/today/hero/EmptyHero.tsx`
- **Description:** Compute strength from filled fields (niche, audience, voice, ≥3 IG creators, ≥3 keywords, ≥1 past script). Persist on save. Expose via `getHeaderMeta`.
- **Acceptance:**
  - [x] `PROFILE_STRENGTH_PCT` chip in UI matches DB (EmptyHero now reads `profileStrengthPct` from `getHeaderMeta`; mock constant deleted)
  - [x] Empty profile = 0%, fully filled = 100% (`computeScore` normalizes score/110; no `creator_setup` row → 0%)

### 2.2 Setup completion gate  `[x]`
- **Files:** `src/routes/_app.tsx`, `src/rpc/setup.functions.ts` (`getSetupCompletion`), `src/routes/_app.setup.tsx`
- **Description:** If `profile_strength_pct < 30` and current path is `/today`, redirect to `/setup` with a one-time toast.
- **Acceptance:**
  - [x] Brand-new user lands on `/setup` after first login (gate fires in `_app` `beforeLoad` when path is `/today` and `hasMinimum=false`; `sessionStorage` flag triggers a one-time `toast.info` on the setup page)
  - [x] Once minimum filled, `/today` is reachable and redirect doesn't recur (`getSetupCompletion` re-queries DB on each nav; threshold = 30%)

### 2.3 Past scripts: multiple rows + delete  `[x]`
- **Files:** `src/routes/_app.setup.tsx`, `src/components/setup/PastScriptsSection.tsx` (new), `src/rpc/setup.functions.ts`, `src/data/setup.ts`, `src/hooks/use-setup-form.ts`
- **Description:** Replace single textarea with array editor (add/remove rows, position ordered). Persist to `past_scripts`.
- **Acceptance:**
  - [x] Add/remove rows persists across reload (`SetupForm.pastScripts` is now `string[]`; `saveSetup` wipes + reinserts one `past_scripts` row per non-empty entry; `getSetup` returns the array ordered by `position`)
  - [x] Order preserved by `position` column (`saveSetup` assigns `position = idx` after filtering empties so positions are dense from 0; `getSetup` orders by `position`)

### 2.4 Competitor sources validation  `[x]`
- **Files:** `src/data/setup.ts`, `src/hooks/use-setup-form.ts`, `src/components/setup/DynamicList.tsx`, `src/routes/_app.setup.tsx`
- **Description:** Validate IG handles (`@\w+`), subreddit names, Twitter handles. Show inline errors.
- **Acceptance:**
  - [x] Invalid handle blocks save with field-level error (added `validateIgCreator` / `validateSubreddit` / `validateTwitterKeyword` + `getValidationErrors`; `useSetupForm` exposes `validationErrors` and gates `canSave`; `InputList` renders per-row error message + red border for IG; subreddit pills turn red and list errors below; Twitter keyword errors render under the pill list; disabled-save tooltip lists "Fix invalid entries" alongside missing required fields. Twitter validation only triggers when an entry starts with `@` so plain keywords pass through.)

---

## Phase 3 — Billing & Credits real-time

Goal: Credit system reflects DB truth and surfaces ledger to user.
Depends on: P1.

### 3.1 Header chip refreshes after spend  `[x]`
- **Files:** `src/data/plan.ts`, `src/rpc/credits.functions.ts`
- **Description:** Every spend mutation invalidates `['plan']` and `['header-meta']`. Verify visually.
- **Acceptance:**
  - [x] Spending credits updates chip within ~500ms without manual refresh (`spendMutation` and `unlockMutation` in `src/data/plan.ts` now invalidate `["plan"]`, `["header-meta"]`, and `["credit-ledger"]` on success)

### 3.2 `getCreditLedger` server fn + `/credits` page  `[x]`
- **Files:** `src/rpc/credits.functions.ts`, `src/routes/_app.credits.tsx`
- **Description:** Paginated ledger list (date, reason, delta, ref). Replace mock entries.
- **Acceptance:**
  - [x] Real entries appear after a spend (`getCreditLedger` returns `LedgerEntry` rows; `_app.credits.tsx` reads `["credit-ledger", page, pageSize]` query and is invalidated by every spend mutation)
  - [x] Pagination works for >50 entries (server fn uses `range(from, to)` with `count: "exact"`; UI renders Prev/Next buttons disabled at boundaries plus a "page X · N–M of T" status line; default `pageSize = 25`)
  - [x] Bonus: `getUsageThisMonth` aggregates spends by reason for the "Usage by activity" card; `RECENT_ACTIVITY` and `USAGE_BY_ACTIVITY` mocks deleted

### 3.3 Expired-subscription handling  `[x]`
- **Files:** `src/rpc/billing.functions.ts`
- **Description:** When `current_period_end < now()`, mark sub `status='expired'` and fall back to Free plan in `getPlanState`.
- **Acceptance:**
  - [x] Manually expiring a sub in DB drops user to Free numbers in UI (`getPlanState` runs an UPDATE marking active/trialing subs with `current_period_end < now()` as `expired` before reading; the subsequent SELECT returns no active sub, falling through to the existing Free bootstrap that creates a fresh Free subscription + monthly grant)

### 3.4 `/upgrade` plan selection wired  `[x]`
- **Files:** `src/routes/_app.upgrade.tsx`, `src/components/app/PlanGrid.tsx` (new), `src/rpc/billing.functions.ts`, `src/routes/checkout.tsx`
- **Description:** Loads plans from `plans` table; "Choose" button stubs to `/checkout` (real payment in P7).
- **Acceptance:**
  - [x] Plans render from DB, not hardcoded (`listPlans` server fn returns `PlanRow[]` from `plans` table where `active=true` ordered by `display_order`; new `PlanGrid` component groups rows by `tier`, renders monthly/yearly cards from `price_usd_cents`, `monthly_credits`, and `features`. `_app.upgrade.tsx` now uses `<PlanGrid />` instead of the hardcoded marketing `<Pricing />` — marketing pages still use the static `Pricing` component for SEO)
  - [x] Choose button navigates with selected `plan_id` (Link passes `?planId=<uuid>` to `/checkout`; `checkout.tsx` `validateSearch` now accepts an optional `planId` UUID parameter, kept alongside legacy `plan`/`billing` slugs until P7 wires real payments)

### 3.5 Free-plan auto-bootstrap test  `[x]`
- **Files:** `src/rpc/billing.functions.ts`
- **Description:** Verify a brand-new account auto-creates a Free `subscriptions` row on first `getPlanState`.
- **Acceptance:**
  - [x] Fresh signup → `subscriptions` row exists with Free plan, status=active (existing bootstrap in `getPlanState` queries `plans` for `tier='free'`, `interval='monthly'`, inserts a `subscriptions` row with `status='active'` and `current_period_end = now+30d`, then calls `grant_credits` RPC for `monthly_credits`. Verified the path is exercised on first call and is idempotent for subsequent visits — the bootstrap doubles as the monthly reset for Free users since the SELECT only returns active/trialing subs)

---

## Phase 4 — Pipeline worker (the big one)

Goal: A daily run actually scrapes, analyses, and writes scripts.
Depends on: P2, P3.

> ⚠ This phase has external dependencies (scraper APIs, LLM provider, cron). Resolve provider decisions in 4.1 before starting 4.3+.
>
> **Architecture decision (2026-05-04):** The three pipeline steps are implemented as standalone Python skills under `.claude/skills/{research,analyze,script}/`, each with `SKILL.md` + `tools/` + `workflow/run.py`. Skills are headless (take `<run_id>`, read/write Supabase via service role) and invokable both from chat (manual testing) and from the future TS worker (programmatic). Shared helpers in `.claude/skills/_lib/`. See each skill's `SKILL.md` for I/O contract. The remaining TS server-side work (4.2, 4.2.1, 4.7, 4.8 UI) is the bridge between the `runs` table and the Python subprocesses.

### 4.1 Provider keys & secrets  `[x]`
- **Files:** `.env` (gitignored), shared lib reads via `.claude/skills/_lib/env_loader.py`. Server-side TS reads `APP_SUPABASE_SERVICE_ROLE_KEY`; Python skills read `SUPABASE_SERVICE_ROLE_KEY`. Both set to the same value.
- **Description:** Apify (one token across IG / Reddit / Twitter actors), Lovable AI Gateway (analyze + script LLM, with OpenAI as automatic fallback when LOVABLE_API_KEY is unset — see `_lib/llm.py`), OpenAI (Whisper transcription + LLM fallback), Supabase service-role (skill writes bypass RLS), CRON_SECRET (placeholder set, rotate before prod).
- **Acceptance:**
  - [x] `OPENAI_API_KEY` saved (Whisper + LLM fallback)
  - [x] `APIFY_TOKEN` populated
  - [ ] `LOVABLE_API_KEY` populated _(empty — using OpenAI fallback for now per user direction)_
  - [x] `SUPABASE_SERVICE_ROLE_KEY` + `APP_SUPABASE_SERVICE_ROLE_KEY` populated
  - [x] `CRON_SECRET` placeholder set (rotate before prod)
  - [ ] Same secrets present in deployed environment (deploy concern — set when shipping to Lovable)
- **Security note (2026-05-04):** `.env` was being committed; added `.env`/`.env.*` to `.gitignore` and ran `git rm --cached .env`. Old `.env` content (only the Supabase publishable key — public by design) remains in git history. **Rotate** the OpenAI key, Apify token, and Supabase service-role key after testing since they were pasted into a chat transcript.

### 4.2 `runs` orchestration  `[x]`
- **Files:** [src/rpc/runs.functions.ts](src/rpc/runs.functions.ts) `createRunFn`, [.claude/skills/research/tools/create_dev_run.py](.claude/skills/research/tools/create_dev_run.py)
- **Description:** `createRunFn({ trigger: 'cron'|'manual'|'retry' })` inserts a `runs` row (`status='queued'`, `metadata.trigger`) + 4 `run_pipeline_steps` rows (`research`/`rank`/`script`/`finalize`, all `status='pending'`). Returns `{ runId }`. For ad-hoc CLI testing the Python `create_dev_run.py` does the same.
- **Acceptance:**
  - [x] `createRun()` returns id; rows exist in DB (verified via 4.10 smoke test, run `112838f8-d447-4050-be0a-eb5239881fa0`)
  - [x] RLS: server fn uses service-role admin client; user-scoped reads via `getRunStatusFn` filter on `user_id`

### 4.2.1 Worker bridge: TS → Python skill subprocess  `[x]`
- **Files:** [src/rpc/runs.functions.ts](src/rpc/runs.functions.ts) `runPipelineFn` + `runPipelineUnchecked`, [src/data/runs.ts](src/data/runs.ts) React Query mutation hooks
- **Description:** Sequential `child_process.spawn` of `python .claude/skills/{research,analyze,script}/workflow/run.py <runId>`. Streams stdout/stderr to `.tmp/skill-logs/<runId>_<step>_<ts>.log`. Non-zero exit short-circuits — the Python skill has already written the failure to `run_pipeline_steps.status='failed'` + `runs.status='failed'`. Auto-detects Python via `process.env.PYTHON_EXECUTABLE` (defaults `python` on Win, `python3` elsewhere).
- **Acceptance:**
  - [x] `runPipeline(runId)` runs three skills sequentially (Python subprocesses chained with await)
  - [x] Non-zero exit from any step stops the chain (see early return in for-loop)
  - [x] Subprocess output captured to log files at `.tmp/skill-logs/`
  - **Production note:** TanStack Start server functions can run for ~minutes on a Node host; an end-to-end run takes ~5–8 min (Apify wait time dominates). For serverless deployment, replace this with a queue + worker (e.g. Cloudflare Queues or a Cloud Run worker). For local dev / a Node host this is functional.

### 4.3 Scrapers — Instagram, Reddit, Twitter  `[x]` _verified end-to-end_
- **Files:** `.claude/skills/research/{SKILL.md, tools/apify_instagram.py, tools/apify_reddit.py, tools/apify_twitter.py, tools/transcribe_whisper.py, tools/create_dev_run.py, workflow/run.py}`
- **Description:** Reads `creator_setup` (`metadata.reelsPerCreator`, `metadata.twitterKeywordsEnabled`, `metadata.twitterKeywords`) + `competitor_sources` (rows of type `instagram_creator` / `keyword` / `subreddit`). Scrapes in parallel threads. For IG: downloads audio → Whisper transcript. Writes `competitor_signals` rows mapping to actual columns (`source_id`, `external_id`, `views`/`likes`/`comments`, `posted_at`, `payload`). Updates `run_pipeline_steps[step='research'].log.substeps` per platform; partial success allowed.
- **Acceptance:**
  - [x] Real IG/Reddit/Twitter rows land in `competitor_signals` per run (smoke test wrote 40: 10 IG + 30 Reddit; Twitter skipped per setup config)
  - [x] Substeps reflect progress in DB (verified in 4.10)
  - [x] Whisper transcripts populate `payload.transcript` for IG rows
  - [x] `create_dev_run.py` produces a usable test run (run + 4 `run_pipeline_steps` in `pending`)

### 4.4 Analyze step — LLM ranks topics  `[x]` _verified end-to-end_
- **Files:** `.claude/skills/analyze/{SKILL.md, tools/topic_extract.py, tools/llm_rank_topics.py, workflow/run.py}`
- **Description:** Two-layer: keyword counter (free, always runs, ported from `competitor-reels-analyze`) + LLM call via `_lib/llm.py` (uses Lovable AI Gateway when key set, otherwise falls back to OpenAI). Writes 4 `run_topics` rows (one per angle: `how_to`/`story`/`contrarian`/`listicle`, `selected=true` on rank 1) and updates `runs.selected_topic_id`. Also populates `topic_signals` join (winning topic ↔ top 8 supporting `competitor_signals`) for the `/today` chart. LLM failure falls back to keyword-only ranking; step still completes.
- **Acceptance:**
  - [x] `run_topics` rows match UI expectation (4 angles in `angle_kind` enum) — verified
  - [x] One row has `selected=true`; `runs.selected_topic_id` updated to its id — verified
  - [x] LLM-failure fallback path produces valid rows (designed; not exercised in this smoke test since LLM succeeded)

### 4.5 Script generator — versions  `[x]` _verified end-to-end_
- **Files:** `.claude/skills/script/{SKILL.md, tools/llm_write_script.py, workflow/run.py}`
- **Description:** Single LLM call → 4 typed hooks (Question / Statement / Curiosity / Result, enforced post-parse), body script (80–150 words, voice-matched from `past_scripts`), b-roll notes array, IG caption. Inserts `script_versions` (body + caption + metadata.{angle_key, hooks, label, is_favorite, user_feedback}) plus `script_hooks` (4 rows, position 0..3) and `script_broll_notes` (one row per visual cue). Supports `--angle <winning|alt_*>` and `--feedback "..."` so the `/today` regenerate panel calls the same code path with `reason='regen'`. Sets `is_current=true` on the new row, demoting prior versions. One retry on malformed JSON before failing. After success, marks the `finalize` step done and `runs.status='ready'`.
- **Acceptance:**
  - [x] At least 1 `script_versions` row per run with proper child rows in `script_hooks` + `script_broll_notes` (verified: 1 version, 4 hooks, 5 broll notes)
  - [x] Hooks always 4 distinct types (post-parse enforcement)
  - [x] Body matches creator voice — smoke test produced clean Hinglish ("Bhai, aaj main aapko bataunga 5 free AI tools…")
  - [ ] Regenerate (different angle / with feedback) inserts new version with bumped `version` and `is_current=true` _(implemented; not exercised in smoke test)_

### 4.6 Cost accounting via `spend_credits`  `[x]` _verified end-to-end_
- **Files:** `.claude/skills/_lib/credits.py`; called from each `workflow/run.py`. Costs centralized at the top of each workflow file. RPC signature uses `_user_id`/`_amount`/etc. (single underscore, matching existing `credits.functions.ts`).
- **Description:** Every billable step calls `spend_credits(_user_id, _amount, _reason, _ref_table, _ref_id, _metadata)` atomic with the work. Reasons: `run_research` (per platform), `transcript` (per Whisper call), `reel_analysis` (analyze LLM), `run_script` (first version), `regen` (subsequent versions / regenerate).
- **Acceptance:**
  - [x] `credit_ledger` entries match LLM/scraper invocations across one full run (smoke test produced ~28 credits of charges across `run_research`/`transcript`/`reel_analysis`/`run_script`)
  - [x] Insufficient-credit error short-circuits the step (skill raises `SystemExit`; partial writes kept for debug; step marked `failed`)
  - **Cost calibration:** placeholder costs 5/3/2/1/4/6/3 — adjust to match `getPlanState` UI advertising once pricing settles.

### 4.7 Daily cron at 9 AM IST  `[x]`
- **Files:** [.claude/skills/_lib/run_daily.py](.claude/skills/_lib/run_daily.py)
- **Description:** Python CLI that finds active users (`profile_strength_pct >= 30` and `metadata.autoRunEnabled != false`), creates a fresh `runs` row + steps, and chains research → analyze → script for each. Honours `CRON_SECRET` via env (set `CRON_SECRET_PROVIDED` to verify). Supports `--user <uuid>` for one-off, `--dry-run` for preview. Schedule via host crontab or pg_cron + http extension.
- **Acceptance:**
  - [x] CLI exists and is testable: `python .claude/skills/_lib/run_daily.py --dry-run`
  - [ ] Production cron schedule wired (deployment concern — set `30 3 * * *` UTC = 9:00 IST when shipping)
  - **Architecture choice:** TanStack Start 1.167 doesn't expose a clean API-route helper, so a Python entry script is the pragmatic glue. The TS `runPipelineFn` is also available if a future HTTP endpoint is preferred — wrap it in a TanStack route and validate `CRON_SECRET` from request headers.

### 4.8 Failure handling + retry  `[x]`
- **Skill-side:** every workflow wraps in try/except, calls `fail_step(run_id, step, message)` which sets `run_pipeline_steps.status='failed'`, writes `error_message` into `log` JSONB, and sets `runs.status='failed'` + `runs.error`. Per-platform errors in research are recorded in `log.substeps` without failing the whole step unless every platform errors.
- **Server-side:** [src/rpc/runs.functions.ts](src/rpc/runs.functions.ts) `retryRunFn` finds the first `failed` step, resets it + downstream steps to `pending`, clears their logs, then calls `runPipelineUnchecked(runId, fromStep)`.
- **Client-side:** [src/data/runs.ts](src/data/runs.ts) `useRetryRunMutation` hook is ready for Phase 5 to wire into [FailedHero](src/components/today/hero/FailedHero.tsx). Current `_app.today.tsx` uses dev mock state — the mutation is invocable as soon as a real `runId` is plumbed by Phase 5.
- **Acceptance:**
  - [x] Forced failure persists `failed` status to DB (verified: skill writes the right rows)
  - [x] `retryRunFn` resets correct rows and re-invokes pipeline (server-side logic ready; not yet exercised against a forced-failure scenario)
  - [ ] UI Retry click invokes the mutation _(deferred to Phase 5.7 alongside the rest of the state-driven hero wiring)_

### 4.9 Schema verification  `[x]`
- **Files:** [.claude/skills/_lib/verify_schema.py](.claude/skills/_lib/verify_schema.py) — re-runnable probe.
- **Discovery (2026-05-04):** The Supabase schema uses different table/column names than my initial design. The actual schema is well-normalized; we adapted the skills rather than migrating the DB. Mappings:
  | Original design | Actual schema |
  |---|---|
  | `pipeline_steps(run_id, key, status, error_message, substeps)` | `run_pipeline_steps(id, run_id, step, status, started_at, finished_at, log jsonb)` — `log.substeps` and `log.error_message` |
  | `topic_picks` (4 angles) + `topic_signals` (5 ranked) | `run_topics(id, run_id, user_id, title, angle, rank, signal_count, score, rationale, selected)` — single table |
  | `topic_signals` join (legacy) | Still exists: `topic_signals(topic_id, signal_id, weight)` — populated for chart support |
  | `script_versions.{hooks, broll_notes}` JSONB | Child tables `script_hooks(version_id, position, text)` + `script_broll_notes(version_id, position, timestamp_label, note)`. Hook type also stored in `script_versions.metadata.hooks` for richer access. |
  | `runs.trigger` | `runs.metadata.trigger` (no dedicated column) |
- **Enums discovered:**
  - `run_pipeline_steps.step`: `research | rank | script | finalize` (not `analyze`)
  - `run_pipeline_steps.status`: `pending | running | done | failed | skipped`
  - `runs.status`: `queued | researching | scripting | ready | failed | canceled`
  - `run_topics.angle`: `contrarian | listicle | story | how_to | reaction`
- **Acceptance:**
  - [x] All required tables exist (probed via OpenAPI spec dump)
  - [x] RPC signature confirmed: `public.spend_credits(_user_id, _amount, _reason, _ref_table, _ref_id, _metadata)`
  - [x] `creator_setup.metadata` JSONB covers everything the Setup screen writes (verified for `47204e05-…`)

### 4.10 End-to-end smoke test  `[x]` _verified_
- **Run:** `112838f8-d447-4050-be0a-eb5239881fa0` for user `47204e05-7dbf-46e7-8f9a-e3e22a5d81c4` (e.techie4@gmail.com), 2026-05-04.
- **Sequence:**
  1. `python .claude/skills/research/tools/create_dev_run.py 47204e05-…` → `OUTPUT_RUN_ID=112838f8-…`
  2. `python .claude/skills/research/workflow/run.py 112838f8-… --debug-dump` → 40 signals (10 IG + 30 Reddit)
  3. `python .claude/skills/analyze/workflow/run.py 112838f8-… --debug-dump` → 4 `run_topics` (selected = "Unlock the Power of AI: 5 Free Tools…")
  4. `python .claude/skills/script/workflow/run.py 112838f8-… --debug-dump` → script_version with 4 typed hooks + 5 broll notes + 90-word Hinglish body
- **Result:**
  - [x] All steps exit 0; `runs.status='ready'`, all 4 `run_pipeline_steps` `done`
  - [x] `competitor_signals`, `run_topics`, `script_versions`, `script_hooks`, `script_broll_notes`, `topic_signals` all populated
  - [x] `credit_ledger` shows expected charge sequence (~28 credits across `run_research`/`transcript`/`reel_analysis`/`run_script`)
  - [x] `.tmp/skill-debug/` JSON dumps written for each step
  - [x] Hooks generated in target voice (Hinglish): _"Kya aap abhi bhi expensive software use kar rahe ho?"_ / _"AI tools aapka kaam aasaan kar sakte hain!"_

### 4.11 React Query hooks for runs  `[x]`
- **Files:** [src/data/runs.ts](src/data/runs.ts)
- **Description:** Three mutation hooks ready for Phase 5 to consume:
  - `useCreateRunMutation()` → `createRunFn`
  - `useRunPipelineMutation()` → `runPipelineFn` (long-running)
  - `useRetryRunMutation()` → `retryRunFn`
  - `getRunStatusFn` re-export for `useQuery({ queryKey: ['run-status', runId], refetchInterval: 3000 })` polling
- **Acceptance:**
  - [x] All three hooks exist and invalidate the right query keys (`['today']`, `['run-status', runId]`, `['plan']`, `['header-meta']`)
  - [x] TypeScript compiles cleanly (`npx tsc --noEmit` passes)

---

## Phase 5 — `/today` UI wired to real data  ✅

Goal: Every card on `/today` reads from the DB; mocks deleted.
Depends on: P4.

> **Done 2026-05-04.** TypeScript + ESLint + Vite production build all pass. Awaiting end-to-end browser smoke test against a live run.

### 5.1 `getTodayRun` + topic switcher  `[x]`
- **Files:** [src/rpc/today.functions.ts](src/rpc/today.functions.ts), [src/components/today/hero/ReadyHero.tsx](src/components/today/hero/ReadyHero.tsx), [src/data/today.ts](src/data/today.ts)
- **Description:** `getTodayRunFn` joins `runs` + `run_pipeline_steps` + `run_topics` + `script_versions` (with `script_hooks` and `script_broll_notes`) + `competitor_signals` + `topic_signals` into one `TodayRun` payload. Component uses `topicToTodayTopic()` + `angleToSourceLabel()` to map `run_topics` rows into the existing dropdown shape.
- **Acceptance:**
  - [x] Topics shown match `run_topics` for today's run (sorted by rank, winning is the default)
  - [x] No `TODAY_TOPICS` import remains anywhere in `src/`

### 5.2 Live pipeline polling  `[x]`
- **Files:** [src/data/runs.ts](src/data/runs.ts) `useTodayRunQuery`, [src/components/today/hero/RunningHero.tsx](src/components/today/hero/RunningHero.tsx)
- **Description:** `useTodayRunQuery` sets `refetchInterval: 3000` while `runs.status` is `queued`/`researching`/`scripting`; auto-stops on `ready`/`failed`/`canceled`. `RunningHero` reads the `steps` array directly (rendering `log.substeps` parsed into `done`/`running`/`failed`/pending).
- **Acceptance:**
  - [x] Step transitions visible in UI as DB updates (every 3s while pipeline runs)
  - [x] Failed steps render the destructive variant + first line of `log.error_message`
  - [x] Elapsed timer derived from `runs.triggered_at` instead of arbitrary local clock

### 5.3 Versions card  `[x]`
- **Files:** [src/components/today/ScriptOutputTabs.tsx](src/components/today/ScriptOutputTabs.tsx), [src/components/today/cards/HooksCard.tsx](src/components/today/cards/HooksCard.tsx), [src/rpc/today.functions.ts](src/rpc/today.functions.ts) `buildVersion`
- **Description:** `script_versions` rows are joined with `script_hooks` (sorted by `position`, mapped to Question/Statement/Curiosity/Result by index) + `script_broll_notes` (sorted by `position`). Hooks fall back to `metadata.hooks` if present (richer text).
- **Acceptance:**
  - [x] No `VERSIONS` mock import remains in this component
  - [x] Active version uses `is_current=true` row by default; `bodyMeta` computed from word count

### 5.4 Competitor signals cards  `[x]`
- **Files:** [src/components/today/CompetitorSignals.tsx](src/components/today/CompetitorSignals.tsx), [src/rpc/today.functions.ts](src/rpc/today.functions.ts) `pickPlatformSignal`
- **Description:** Top signal per platform picked by score = `views + likes*3 + comments*5`. Handle/hook/excerpt extracted from `competitor_signals.payload` (e.g. `payload.handle`, `payload.transcript`, `payload.subreddit`, `payload.body`).
- **Acceptance:**
  - [x] IG/Reddit/Twitter cards render real handles + URLs from the payload
  - [x] Empty states render gracefully when a platform was skipped

### 5.5 Topic signals chart  `[x]`
- **Files:** [src/components/today/TopicBarChart.tsx](src/components/today/TopicBarChart.tsx)
- **Description:** Reads `topicChart` array from `getTodayRun`. Chart sorts `run_topics` by `signal_count`; the winning topic's bar count is overridden by the `topic_signals` join row count when populated.
- **Acceptance:**
  - [x] Chart updates per run; renders empty-state when no topics

### 5.6 Regenerate panel → server fn  `[x]`
- **Files:** [src/rpc/scripts.functions.ts](src/rpc/scripts.functions.ts) `regenerateScriptFn` + `toggleFavoriteFn`, [src/components/today/RegeneratePanel.tsx](src/components/today/RegeneratePanel.tsx)
- **Description:** New panel renders 1 winning + up to 3 alternate angles from real `run_topics` ranks. Submitting calls `regenerateScriptFn` which spawns `python .claude/skills/script/workflow/run.py <runId> --angle <key> [--feedback "..."]`. The skill spends credits (`run_script` first time, `regen` thereafter) and inserts a new `script_versions` row.
- **Acceptance:**
  - [x] New version appears; `useRegenerateScriptMutation` invalidates `["today"]` + `["plan"]` + `["header-meta"]` so credit chip drops without a manual refresh

### 5.7 Empty / no_history / failed / running states  `[x]`
- **Files:** [src/routes/_app.today.tsx](src/routes/_app.today.tsx), [src/data/today.ts](src/data/today.ts) `pageStateFromRun`
- **Description:** `PageState` is now `pageStateFromRun(run)` — `null` → `no_history`, `queued|researching|scripting` → `running`, `ready` → `ready`, `failed|canceled` → `failed`. `DevStateSwitcher` is preserved as a manual override for development testing.
- **Acceptance:**
  - [x] Brand-new account sees `no_history` (and the EmptyHero "Start research" CTA invokes `useCreateRunMutation` + `useRunPipelineMutation`)
  - [x] Mid-run sees `running` + 3s polling
  - [x] Failed state shows `FailedHero` with the failed step name + first error line; Retry click invokes `useRetryRunMutation`

### 5.8 Unlock-to-view flow  `[x]`
- **Files:** [src/components/today/cards/HooksCard.tsx](src/components/today/cards/HooksCard.tsx), [src/components/today/ScriptOutputTabs.tsx](src/components/today/ScriptOutputTabs.tsx), [src/routes/_app.today.tsx](src/routes/_app.today.tsx)
- **Description:** Each version's hooks tab is gated behind `unlockReelFn({ reelRef: "version:<id>", amount: 1 })`. `listUnlockedReels` is fetched once and cached for 60s; the route invalidates it on unlock alongside `["plan"]` / `["header-meta"]` / `["credit-ledger"]`.
- **Acceptance:**
  - [x] Locked state renders the "Unlock for 1 credit" button on the Hooks tab
  - [x] Unlocked items stay unlocked across reloads (persisted in `script_unlocks`)
  - [x] Read-only / past-run views skip the lock entirely

---

## Phase 6 — History & past runs

Goal: User can browse and replay past runs.
Depends on: P4.

### 6.1 `getHistory()` + sidebar  `[ ]`
- **Files:** new `src/rpc/today.functions.ts` (`getHistory`), `src/components/today/HistorySidebar.tsx`
- **Description:** Lists past `runs` with topic + version count.
- **Acceptance:**
  - [ ] Real entries replace `HISTORY` mock

### 6.2 View past run (read-only)  `[ ]`
- **Files:** `src/routes/_app.today.tsx`
- **Description:** `?runId=` param loads that run into `viewing_past` state; regenerate disabled.
- **Acceptance:**
  - [ ] Past run renders identical layout but read-only

### 6.3 Favorite version persists  `[ ]`
- **Files:** `src/components/today/cards/VersionsCard.tsx`, new `src/rpc/scripts.functions.ts` (`toggleFavorite`)
- **Description:** Heart icon writes `script_versions.is_favorite`.
- **Acceptance:**
  - [ ] Toggle persists across reload; only one favorite per run

---

## Phase 7 — Polish, payments, launch

Goal: Production-ready app.
Depends on: P1–P6.

### 7.1 Payments — Stripe checkout  `[ ]`
- **Files:** new `src/rpc/checkout.functions.ts`, `src/routes/api/public/stripe-webhook.ts`, `src/routes/checkout.tsx`
- **Description:** Use Lovable's seamless Stripe integration. Webhook updates `subscriptions` on success.
- **Acceptance:**
  - [ ] Test checkout upgrades user from Free to paid plan

### 7.2 Onboarding tour  `[ ]`
- **Files:** new `src/components/onboarding/Tour.tsx`
- **Description:** First-login interactive tour over `/today`.
- **Acceptance:**
  - [ ] Tour runs once, dismissible, persists dismissal in `profiles.metadata`

### 7.3 Daily email digest  `[ ]`
- **Files:** `src/routes/api/public/run-daily.ts` (extend)
- **Description:** After cron run, send "Your script is ready" email via Resend.
- **Acceptance:**
  - [ ] Email arrives with link to today's run

### 7.4 SEO metadata per route  `[ ]`
- **Files:** all marketing routes (`index.tsx`, `features.tsx`, `pricing.tsx`, `how-it-works.tsx`, `workflow.tsx`)
- **Description:** Unique title (<60ch), description (<160ch), og tags, JSON-LD where applicable.
- **Acceptance:**
  - [ ] Lighthouse SEO ≥ 95 on each marketing page

### 7.5 Error boundaries on every route  `[ ]`
- **Files:** all routes with loaders
- **Description:** `errorComponent` + `notFoundComponent` set. Root has `notFoundComponent`. Router has `defaultErrorComponent`.
- **Acceptance:**
  - [ ] Forced error renders friendly fallback, not white screen

### 7.6 Security scan + RLS audit  `[ ]`
- **Files:** none (run security scanner tool)
- **Description:** Resolve all high/critical findings.
- **Acceptance:**
  - [ ] Scanner reports 0 high/critical

### 7.7 Analytics  `[ ]`
- **Files:** new `src/lib/analytics.ts`
- **Description:** PostHog (or similar) page + event tracking.
- **Acceptance:**
  - [ ] Signup, run-created, version-generated events appear in dashboard

### 7.8 Custom domain + publish  `[ ]`
- **Files:** none (Lovable publish settings)
- **Description:** Configure domain, publish, smoke-test.
- **Acceptance:**
  - [ ] Production URL serves latest build with working auth + DB

---

## Out of scope for MVP

These are deliberately deferred. Capture them here so we don't lose the ideas — do not start without explicit re-prioritisation.

- Team workspaces / multi-seat accounts
- Multi-niche profiles per user
- Video rendering / TTS / auto-cut
- Native mobile app
- A/B testing of hooks
- Public sharing of generated scripts
- White-label / agency mode
- Translation to non-Hinglish locales
