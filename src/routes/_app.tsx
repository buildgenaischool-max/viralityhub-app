import { useEffect } from "react";
import {
  createFileRoute,
  Outlet,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app/AppSidebar";
import { AppTopBar } from "@/components/app/AppTopBar";
import { hasPersistedSession, supabase } from "@/integrations/supabase/client";
import { ensureProfile } from "@/integrations/supabase/ensure-profile";
import { getSetupCompletion } from "@/rpc/setup.functions";

export const SETUP_GATE_FLAG = "viralityhub:setup:from-gate";

export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ location }) => {
    // Auth + setup gates only run client-side. Auth state lives in
    // localStorage, so the server cannot make this decision; on SSR
    // we let the route render and re-check during client hydration.
    if (typeof window === "undefined") return;

    if (!(await hasPersistedSession())) {
      throw redirect({
        to: "/login",
        search: { redirect: location.href },
      });
    }

    if (location.pathname === "/today") {
      const { hasMinimum } = await getSetupCompletion();
      if (!hasMinimum) {
        window.sessionStorage.setItem(SETUP_GATE_FLAG, "1");
        throw redirect({ to: "/setup", replace: true });
      }
    }
  },
  component: AppShell,
});

function AppShell() {
  const navigate = useNavigate();

  // Hydration safety net: beforeLoad skips on SSR, so re-check auth on
  // mount and on sign-out events to bounce unauthed users to /login.
  useEffect(() => {
    let cancelled = false;
    void hasPersistedSession().then((ok) => {
      if (cancelled) return;
      if (!ok) {
        navigate({ to: "/login", replace: true });
        return;
      }
      void ensureProfile();
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        navigate({ to: "/login", replace: true });
        return;
      }
      if (
        session?.user &&
        (event === "SIGNED_IN" ||
          event === "INITIAL_SESSION" ||
          event === "TOKEN_REFRESHED")
      ) {
        void ensureProfile();
      }
    });
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppTopBar />
          <main className="flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
