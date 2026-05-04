## Problem

The migration `supabase/migrations/20260504000000_profile_auto_create.sql` tries to attach a trigger to `auth.users`. In Lovable Cloud / hosted Supabase, the migration runner executes as a role that cannot reference the `auth` schema, so the SQL fails with `relation "auth" does not exist`. We can't fix this with SQL alone — we need a different mechanism for guaranteeing every signed-in user has a `profiles` row.

## Approach

Drop the trigger-based approach and ensure the profile row exists from the application side, in two complementary places:

1. **A `SECURITY DEFINER` RPC `public.ensure_profile()`** that the *current authenticated user* can call. It inserts into `public.profiles` using `auth.uid()` and `auth.jwt()` claims (email, name) with `ON CONFLICT (id) DO NOTHING`. Safe because it can only ever create the caller's own row.
2. **Call it from the client** right after a successful session is established:
   - In `src/routes/login.tsx`, `src/routes/signup.tsx` after `signInWith*` / `signUp` succeeds.
   - In `src/integrations/supabase/client.ts` (or a small `useEnsureProfile` hook mounted in `src/routes/_app.tsx`) on `onAuthStateChange` `SIGNED_IN` events, so OAuth redirects and existing users without profiles are also covered.

The RPC is idempotent, so calling it on every sign-in is harmless.

## Changes

- **New migration** `supabase/migrations/20260504010000_ensure_profile_rpc.sql`:
  - Drop the broken trigger SQL from the prior migration is not possible (already-failed migration leaves nothing behind), but mark the old file as superseded by replacing its body with a no-op comment so reruns succeed.
  - Create `public.ensure_profile()` returning void, `language plpgsql security definer set search_path = public`, body inserts `(auth.uid(), auth.jwt()->>'email', coalesce(auth.jwt()->'user_metadata'->>'display_name', auth.jwt()->'user_metadata'->>'full_name', auth.jwt()->'user_metadata'->>'name', split_part(auth.jwt()->>'email','@',1)))` into `profiles` with `on conflict (id) do nothing`.
  - `grant execute on function public.ensure_profile() to authenticated;`

- **`src/integrations/supabase/client.ts`** (or new `src/integrations/supabase/ensure-profile.ts`): export `ensureProfile()` that calls `supabase.rpc('ensure_profile')` and swallows errors with a console warn.

- **`src/routes/_app.tsx`**: in a `useEffect`, subscribe to `supabase.auth.onAuthStateChange` and call `ensureProfile()` on `SIGNED_IN` / `INITIAL_SESSION` with a user. Unsubscribe on cleanup.

- **`src/routes/login.tsx` / `signup.tsx`**: after successful auth call `await ensureProfile()` before navigating, so the very first protected-page load already has a profile row.

- **`Tasks.md`**: keep 1.2 checked but add a note that profile creation is handled via RPC instead of trigger.

## Why not the trigger

Hosted Supabase blocks DDL on `auth.*` for the migration role. Even when it works, the trigger approach hides logic in the database; the RPC keeps it in code we can inspect, and the `ON CONFLICT DO NOTHING` makes repeated client calls free.
