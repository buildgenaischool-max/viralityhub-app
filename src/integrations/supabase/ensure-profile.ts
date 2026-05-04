import { supabase } from "./client";

/**
 * Idempotently ensures a `public.profiles` row exists for the currently
 * authenticated user. Safe to call on every sign-in — the underlying RPC
 * uses `ON CONFLICT (id) DO NOTHING`.
 *
 * Errors are logged but never thrown so this can be fire-and-forget from
 * auth state listeners.
 */
export async function ensureProfile(): Promise<void> {
  try {
    const { error } = await supabase.rpc("ensure_profile");
    if (error) {
      console.warn("[ensureProfile] RPC failed:", error.message);
    }
  } catch (err) {
    console.warn("[ensureProfile] unexpected error:", err);
  }
}
