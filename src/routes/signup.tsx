import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Check, Sparkles, ArrowRight, Play, Loader2 } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { ensureProfile } from "@/integrations/supabase/ensure-profile";
import { friendlyAuthError } from "@/lib/auth-errors";
import testimonialPriya from "@/assets/testimonial-priya.jpg";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Sign up — ViralityHub" },
      {
        name: "description",
        content:
          "Create your free ViralityHub account. Discover viral reels in your niche and turn them into ready-to-shoot scripts.",
      },
      { property: "og:title", content: "Sign up — ViralityHub" },
      {
        property: "og:description",
        content:
          "Create your free ViralityHub account. Discover viral reels in your niche and turn them into ready-to-shoot scripts.",
      },
    ],
  }),
  component: SignupPage,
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

function SignupPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const busy = submitting || googleLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setConfirmError(null);
    setInfo(null);
    if (password.length < 8) {
      setConfirmError("Password is too short. Use at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setConfirmError("Passwords don't match");
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: window.location.origin + "/today",
        data: { display_name: fullName.trim() },
      },
    });
    setSubmitting(false);
    if (error) {
      setConfirmError(friendlyAuthError(error.message));
      return;
    }
    if (data.session) {
      await ensureProfile();
      navigate({ to: "/today" });
    } else {
      setInfo("Check your email to confirm your account, then log in.");
    }
  };

  const handleGoogle = async () => {
    if (busy) return;
    setConfirmError(null);
    setGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/today" },
    });
    if (error) {
      setGoogleLoading(false);
      setConfirmError(friendlyAuthError(error.message));
    }
  };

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
                Join 10,000+ creators
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
                Find <span className="font-serif-italic gradient-text">viral</span> reels
                <br />
                and turn them into
                <br />
                <span className="font-serif-italic gradient-text">scripts</span> that convert.
              </h1>

              <p className="mt-5 max-w-md text-base text-ink-soft">
                Stop guessing what works. Start with proven hooks from your niche and ship in minutes.
              </p>

              <ul className="mt-8 space-y-3">
                {[
                  "Track competitor reels in real time",
                  "Discover viral hooks that actually convert",
                  "Generate ready-to-shoot scripts in seconds",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full gradient-brand shadow-soft">
                      <Check className="h-3.5 w-3.5 text-white" />
                    </span>
                    <span className="text-sm font-medium text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Floating reel chip + testimonial */}
            <div className="relative mt-12">
              <div className="absolute -top-6 right-4 hidden rotate-6 items-center gap-2 rounded-2xl border border-border/70 bg-surface px-3 py-2 shadow-lift md:flex">
                <span className="flex h-7 w-7 items-center justify-center rounded-full gradient-brand">
                  <Play className="h-3.5 w-3.5 fill-white text-white" />
                </span>
                <div className="text-left">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-ink-soft">Trending</p>
                  <p className="text-xs font-semibold text-foreground">2.4M views</p>
                </div>
              </div>

              <div className="rounded-2xl border border-border/70 bg-surface p-5 shadow-soft">
                <p className="text-sm leading-relaxed text-foreground">
                  "ViralityHub saved me <span className="font-semibold">10+ hours a week</span>. I find a winning hook,
                  generate a script, and shoot the same day."
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <img
                    src={testimonialPriya}
                    alt="Priya Sharma headshot"
                    width={36}
                    height={36}
                    loading="lazy"
                    className="h-9 w-9 rounded-full object-cover ring-2 ring-brand-pink/30"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Priya Sharma</p>
                    <p className="text-xs text-ink-soft">240k followers · Lifestyle creator</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT — Form panel */}
        <section className="flex items-center justify-center bg-surface px-6 py-12 md:px-12">
          <div className="w-full max-w-[420px]">
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Create your <span className="font-serif-italic gradient-text">account</span>
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Start finding viral reels in your niche today.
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
                <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-foreground">
                  Full name
                </label>
                <Input
                  id="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Priya Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-11 rounded-xl border-border bg-surface px-4 text-sm shadow-none focus-visible:ring-2 focus-visible:ring-brand-pink/40"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="priya@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-xl border-border bg-surface px-4 text-sm shadow-none focus-visible:ring-2 focus-visible:ring-brand-pink/40"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-foreground">
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (confirmError) setConfirmError(null);
                    }}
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

              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-foreground">
                  Confirm password
                </label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (confirmError) setConfirmError(null);
                    }}
                    className="h-11 rounded-xl border-border bg-surface px-4 pr-11 text-sm shadow-none focus-visible:ring-2 focus-visible:ring-brand-pink/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((s) => !s)}
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-soft transition-colors hover:text-foreground"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {confirmError && (
                  <p className="mt-1.5 text-xs font-medium text-destructive">{confirmError}</p>
                )}
              </div>

              {info && (
                <p className="rounded-lg border border-brand-pink/30 bg-brand-pink/5 px-3 py-2 text-xs font-medium text-foreground">
                  {info}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="group mt-2 flex w-full items-center justify-center gap-2 rounded-full gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-soft transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Start Free Trial <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></>}
              </button>

              <p className="text-center text-xs text-ink-soft">
                Free 14-day trial · No credit card required
              </p>
            </form>

            <p className="mt-6 text-center text-xs leading-relaxed text-ink-soft">
              By signing up, you agree to our{" "}
              <a href="#" className="font-medium text-foreground underline-offset-2 hover:underline">
                Terms
              </a>{" "}
              and{" "}
              <a href="#" className="font-medium text-foreground underline-offset-2 hover:underline">
                Privacy Policy
              </a>
              .
            </p>

            <p className="mt-8 text-center text-sm text-ink-soft">
              Already have an account?{" "}
              <Link to="/login" preload="intent" preloadDelay={0} className="font-semibold gradient-text">
                Log in
              </Link>
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
