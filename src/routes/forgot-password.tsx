import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Check,
  ShieldCheck,
  Clock,
  Smartphone,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — ViralityHub" },
      {
        name: "description",
        content:
          "Forgot your ViralityHub password? Enter your email and we'll send you a secure link to reset it in minutes.",
      },
      { property: "og:title", content: "Reset your password — ViralityHub" },
      {
        property: "og:description",
        content:
          "Forgot your ViralityHub password? Enter your email and we'll send you a secure link to reset it in minutes.",
      },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitted">("idle");
  const [resentLabel, setResentLabel] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const reassurances = [
    { icon: ShieldCheck, label: "Secure reset link" },
    { icon: Clock, label: "Expires in 60 min" },
    { icon: Smartphone, label: "Works on any device" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + "/reset-password",
    });
    setSubmitting(false);
    // Always show success to avoid enumerating accounts.
    setStatus("submitted");
  };

  const handleResend = async () => {
    if (submitting) return;
    setSubmitting(true);
    await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + "/reset-password",
    });
    setSubmitting(false);
    setResentLabel(true);
    window.setTimeout(() => setResentLabel(false), 2000);
  };

  const handleUseDifferent = () => {
    setStatus("idle");
    setEmail("");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="grid flex-1 md:grid-cols-2">
        {/* LEFT — Reassurance panel */}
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
                Forgot password
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
                No worries — let's get you{" "}
                <span className="font-serif-italic gradient-text">back in</span>.
              </h1>

              <p className="mt-5 max-w-md text-base text-ink-soft">
                Drop in the email you signed up with and we'll send a secure link to set a new
                password. You'll be back to chasing viral hooks in minutes.
              </p>

              <div className="mt-8 grid grid-cols-3 gap-3">
                {reassurances.map((r) => (
                  <div
                    key={r.label}
                    className="rounded-2xl border border-border/70 bg-surface/80 p-4 shadow-soft backdrop-blur"
                  >
                    <r.icon className="h-4 w-4 text-brand-pink" />
                    <p className="mt-3 text-[12px] font-semibold leading-tight text-foreground">
                      {r.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-12 rounded-2xl border border-border/70 bg-surface p-5 shadow-soft">
              <p className="text-sm leading-relaxed text-foreground">
                Didn't get the email or stuck on something else? Our team usually replies in under
                an hour.
              </p>
              <a
                href="mailto:hello@viralityhub.app"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold gradient-text"
              >
                Contact support
                <ArrowRight className="h-3.5 w-3.5 text-brand-pink" />
              </a>
            </div>
          </div>
        </section>

        {/* RIGHT — Form / confirmation panel */}
        <section className="flex items-center justify-center bg-surface px-6 py-12 md:px-12">
          <div className="w-full max-w-[420px]">
            {status === "idle" ? (
              <>
                <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                  Reset your <span className="font-serif-italic gradient-text">password</span>
                </h2>
                <p className="mt-2 text-sm text-ink-soft">
                  Enter the email tied to your account and we'll send you a reset link.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                        aria-hidden="true"
                      />
                      <Input
                        id="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-11 rounded-xl border-border bg-surface pl-10 pr-4 text-sm shadow-none focus-visible:ring-2 focus-visible:ring-brand-pink/40"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="group mt-2 flex w-full items-center justify-center gap-2 rounded-full gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-soft transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Send reset link
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </form>

                <Link
                  to="/login"
                  preload="intent"
                  preloadDelay={0}
                  className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-foreground"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to login
                </Link>
              </>
            ) : (
              <>
                <div className="flex h-14 w-14 items-center justify-center rounded-full gradient-brand shadow-soft">
                  <Check className="h-7 w-7 text-white" strokeWidth={3} />
                </div>

                <h2 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                  Check your <span className="font-serif-italic gradient-text">inbox</span>
                </h2>
                <p className="mt-3 text-sm text-ink-soft">
                  We sent a password reset link to{" "}
                  <span className="font-semibold text-foreground">{email}</span>. The link expires
                  in 60 minutes.
                </p>
                <p className="mt-2 text-xs text-ink-soft">
                  Don't see it? Check your spam folder or try resending below.
                </p>

                <div className="mt-8 space-y-3">
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={submitting}
                    className="relative flex w-full items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground shadow-soft transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/40 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {resentLabel ? (
                      <>
                        <Check className="h-4 w-4 text-brand-pink" />
                        Sent!
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4" />
                        Resend email
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleUseDifferent}
                    className="w-full text-center text-sm font-medium text-ink-soft transition-colors hover:text-foreground"
                  >
                    Use a different email
                  </button>
                </div>

                <div className="my-8 h-px bg-border" />

                <Link
                  to="/login"
                  preload="intent"
                  preloadDelay={0}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-foreground"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to login
                </Link>
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
