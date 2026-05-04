import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Sparkles, ArrowRight, Zap, TrendingUp, Clock, Loader2 } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { ensureProfile } from "@/integrations/supabase/ensure-profile";
import { friendlyAuthError } from "@/lib/auth-errors";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — ViralityHub" },
      {
        name: "description",
        content:
          "Welcome back to ViralityHub. Log in to discover viral reels in your niche and turn them into ready-to-shoot scripts.",
      },
      { property: "og:title", content: "Log in — ViralityHub" },
      {
        property: "og:description",
        content:
          "Welcome back to ViralityHub. Log in to discover viral reels in your niche and turn them into ready-to-shoot scripts.",
      },
    ],
  }),
  component: LoginPage,
});

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const busy = submitting || googleLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSubmitting(false);
    if (error) {
      setError(friendlyAuthError(error.message));
      return;
    }
    await ensureProfile();
    navigate({ to: "/today" });
  };

  const handleGoogle = async () => {
    if (busy) return;
    setError(null);
    setGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/today" },
    });
    if (error) {
      setGoogleLoading(false);
      setError(friendlyAuthError(error.message));
    }
    // On success the browser navigates away; no need to clear loading.
  };

  const stats = [
    { icon: TrendingUp, label: "Viral hooks tracked", value: "1.2M+" },
    { icon: Zap, label: "Scripts generated", value: "340k" },
    { icon: Clock, label: "Avg. time saved", value: "10 hrs/wk" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="grid flex-1 md:grid-cols-2">
        {/* LEFT — Brand panel */}
        <section className="relative overflow-hidden border-b border-border md:border-b-0 md:border-r">
          <div
            className="absolute inset-0 -z-10"
            style={{ backgroundImage: "var(--gradient-brand-soft)" }}
            aria-hidden="true"
          />
          <div
            className="halo-bg absolute -left-32 -top-32 -z-10 h-[420px] w-[420px] rounded-full blur-3xl"
            aria-hidden="true"
          />
          <div
            className="halo-bg absolute -bottom-40 -right-32 -z-10 h-[360px] w-[360px] rounded-full blur-3xl opacity-70"
            aria-hidden="true"
          />

          <div className="mx-auto flex h-full max-w-lg flex-col justify-between px-6 py-12 md:px-10 md:py-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-surface/80 px-3 py-1 text-xs font-medium text-foreground shadow-soft backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-brand-pink" />
                Welcome back
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
                Your next <span className="font-serif-italic gradient-text">viral</span> reel
                <br />
                is one login{" "}
                <span className="font-serif-italic gradient-text">away</span>.
              </h1>

              <p className="mt-5 max-w-md text-base text-ink-soft">
                Pick up where you left off. Your saved hooks, scripts, and competitor insights are
                ready and waiting.
              </p>

              <div className="mt-8 grid grid-cols-3 gap-3">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl border border-border/70 bg-surface/80 p-4 shadow-soft backdrop-blur"
                  >
                    <s.icon className="h-4 w-4 text-brand-pink" />
                    <p className="mt-3 text-lg font-bold text-foreground">{s.value}</p>
                    <p className="mt-0.5 text-[11px] leading-tight text-ink-soft">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Mini testimonial */}
            <div className="mt-12 rounded-2xl border border-border/70 bg-surface p-5 shadow-soft">
              <p className="text-sm leading-relaxed text-foreground">
                "I check ViralityHub every morning before I shoot. It's the first thing I open after coffee."
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full gradient-brand text-sm font-semibold text-white">
                  J
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Jordan Reyes</p>
                  <p className="text-xs text-ink-soft">180k followers · Fitness creator</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT — Form panel */}
        <section className="flex items-center justify-center bg-surface px-6 py-12 md:px-12">
          <div className="w-full max-w-[420px]">
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Log in to your <span className="font-serif-italic gradient-text">account</span>
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Welcome back. Let's find your next viral hook.
            </p>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={busy}
              className="mt-8 flex w-full items-center justify-center gap-3 rounded-full border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground shadow-soft transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
              Continue with Google
            </button>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-medium uppercase tracking-wide text-ink-soft">or</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-xl border-border bg-surface px-4 text-sm shadow-none focus-visible:ring-2 focus-visible:ring-brand-pink/40"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="block text-sm font-medium text-foreground">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    preload="intent"
                    preloadDelay={0}
                    className="text-xs font-medium text-ink-soft transition-colors hover:text-foreground"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 rounded-xl border-border bg-surface px-4 pr-11 text-sm shadow-none focus-visible:ring-2 focus-visible:ring-brand-pink/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-soft transition-colors hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="group mt-2 flex w-full items-center justify-center gap-2 rounded-full gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-soft transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Log in <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></>}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-ink-soft">
              Don't have an account?{" "}
              <Link to="/signup" preload="intent" preloadDelay={0} className="font-semibold gradient-text">
                Sign up free
              </Link>
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
