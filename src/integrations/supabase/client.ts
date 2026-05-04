import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  import.meta.env.VITE_PUBLIC_SUPABASE_URL ||
  "https://cpwrpwwmneenlnbitjqe.supabase.co";
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_yYlaHx8t57jeTg3v9lcE_A_KT8U5CZe";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: typeof window !== "undefined" ? window.localStorage : undefined,
  },
});

const PROJECT_REF = new URL(SUPABASE_URL).hostname.split(".")[0];
const STORAGE_KEY = `sb-${PROJECT_REF}-auth-token`;

/**
 * True when a non-expired session is reachable — either from the in-memory
 * client or directly from localStorage. The storage fallback exists because
 * supabase-js can return null from getSession() on cold start (hard reload)
 * before its async storage hydration completes, racing route guards.
 */
export async function hasPersistedSession(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  if (data.session) return true;
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { expires_at?: number };
    if (!parsed.expires_at) return false;
    return parsed.expires_at * 1000 > Date.now();
  } catch {
    return false;
  }
}
