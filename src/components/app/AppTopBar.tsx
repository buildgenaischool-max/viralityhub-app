import { Link, useNavigate } from "@tanstack/react-router";
import { Gem, LogOut } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { usePlan } from "@/data/plan";
import { supabase } from "@/integrations/supabase/client";

export function AppTopBar() {
  const plan = usePlan();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/70 bg-background/85 px-3 backdrop-blur md:px-5">
      <SidebarTrigger className="md:hidden" />

      <div className="ml-auto flex items-center gap-2">
        <Link
          to="/credits"
          preload="intent"
          aria-label={`Credits — ${plan.used} of ${plan.included} used. View usage details.`}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground shadow-soft transition-colors hover:bg-muted"
        >
          <Gem className="h-3.5 w-3.5 text-brand-pink" />
          <span>
            <span className="font-bold">{plan.used}</span>
            <span className="text-ink-soft"> / {plan.included}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          aria-label="Sign out"
          title="Sign out"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-ink-soft shadow-soft transition-colors hover:bg-muted hover:text-foreground"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
