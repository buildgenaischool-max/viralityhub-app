import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  process.env.VITE_PUBLIC_SUPABASE_URL ||
  "https://cpwrpwwmneenlnbitjqe.supabase.co";
const SERVICE_ROLE_KEY = process.env.APP_SUPABASE_SERVICE_ROLE_KEY;

if (!SERVICE_ROLE_KEY) {
  // Don't throw at import time — server functions may not need admin.
  console.warn(
    "[supabase.server] APP_SUPABASE_SERVICE_ROLE_KEY is not set; admin client will fail at use time.",
  );
}

export const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY ?? "", {
  auth: { persistSession: false, autoRefreshToken: false },
});
