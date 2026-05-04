import { useEffect, useState } from "react";
import {
  createFileRoute,
  Link,
  useNavigate,
  useSearch,
} from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  Check,
  CreditCard,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type PlanId = "starter" | "creator" | "studio";
type Billing = "monthly" | "yearly";

const PLANS: Record<
  PlanId,
  {
    name: string;
    tagline: string;
    monthly: number;
    yearly: number;
    badge?: string;
    features: string[];
  }
> = {
  starter: {
    name: "Starter",
    tagline: "For creators getting serious",
    monthly: 19,
    yearly: 15,
    features: [
      "100 viral reels analyzed / mo",
      "20 script generations / mo",
      "1 niche tracker",
      "Email support",
    ],
  },
  creator: {
    name: "Creator",
    tagline: "Most popular for growing accounts",
    monthly: 39,
    yearly: 31,
    badge: "Most popular",
    features: [
      "Unlimited viral reels analyzed",
      "150 script generations / mo",
      "5 niche trackers",
      "Competitor insights",
    ],
  },
  studio: {
    name: "Studio",
    tagline: "For agencies and teams",
    monthly: 99,
    yearly: 79,
    features: [
      "Everything in Creator",
      "Unlimited script generations",
      "Unlimited niches",
      "Team seats + priority support",
    ],
  },
};

type CheckoutSearch = { plan: PlanId; billing: Billing; planId?: string };

const PLAN_IDS: PlanId[] = ["starter", "creator", "studio"];
const BILLING_IDS: Billing[] = ["monthly", "yearly"];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/checkout")({
  validateSearch: (search: Record<string, unknown>): CheckoutSearch => {
    const plan = PLAN_IDS.includes(search.plan as PlanId)
      ? (search.plan as PlanId)
      : "creator";
    const billing = BILLING_IDS.includes(search.billing as Billing)
      ? (search.billing as Billing)
      : "yearly";
    const rawPlanId = typeof search.planId === "string" ? search.planId : undefined;
    const planId = rawPlanId && UUID_RE.test(rawPlanId) ? rawPlanId : undefined;
    return { plan, billing, planId };
  },
  head: () => ({
    meta: [
      { title: "Checkout — ViralityHub" },
      {
        name: "description",
        content:
          "Complete your ViralityHub subscription. Secure checkout, cancel anytime, and start finding viral reels in minutes.",
      },
      { property: "og:title", content: "Checkout — ViralityHub" },
      {
        property: "og:description",
        content:
          "Complete your ViralityHub subscription. Secure checkout, cancel anytime.",
      },
    ],
  }),
  component: CheckoutPage,
});

function formatCardNumber(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function CheckoutPage() {
  const { plan, billing } = useSearch({ from: "/checkout" });
  const navigate = useNavigate({ from: "/checkout" });

  const planData = PLANS[plan as PlanId] ?? PLANS.starter;

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardholder, setCardholder] = useState("");
  const [country, setCountry] = useState("US");
  const [postal, setPostal] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [status, setStatus] = useState<"idle" | "processing" | "success">(
    "idle",
  );

  const setBilling = (b: Billing) => {
    navigate({ search: (prev) => ({ ...prev, billing: b }), replace: true });
  };

  const isYearly = billing === "yearly";
  const perMonth = isYearly ? planData.yearly : planData.monthly;
  const monthlyTotal = planData.monthly;
  const totalToday = isYearly ? planData.yearly * 12 : planData.monthly;
  const yearlyMonthlyTotal = planData.monthly * 12;
  const yearlySavings = yearlyMonthlyTotal - planData.yearly * 12;

  const renewDate = (() => {
    const d = new Date();
    if (isYearly) d.setFullYear(d.getFullYear() + 1);
    else d.setMonth(d.getMonth() + 1);
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  })();

  const requiredFilled =
    email.trim() &&
    fullName.trim() &&
    cardNumber.replace(/\s/g, "").length >= 13 &&
    expiry.length === 5 &&
    cvc.length >= 3 &&
    cardholder.trim() &&
    postal.trim();
  const canSubmit = Boolean(requiredFilled) && acceptedTerms && status === "idle";

  useEffect(() => {
    if (status !== "processing") return;
    const t = setTimeout(() => setStatus("success"), 900);
    return () => clearTimeout(t);
  }, [status]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setStatus("processing");
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] halo-bg blur-3xl" />

        <div className="mx-auto max-w-[1200px] px-5 pb-24 pt-10 md:pt-16 lg:px-8">
          {status !== "success" ? (
            <CheckoutForm
              plan={plan}
              planData={planData}
              billing={billing}
              setBilling={setBilling}
              email={email}
              setEmail={setEmail}
              fullName={fullName}
              setFullName={setFullName}
              cardNumber={cardNumber}
              setCardNumber={setCardNumber}
              expiry={expiry}
              setExpiry={setExpiry}
              cvc={cvc}
              setCvc={setCvc}
              cardholder={cardholder}
              setCardholder={setCardholder}
              country={country}
              setCountry={setCountry}
              postal={postal}
              setPostal={setPostal}
              acceptedTerms={acceptedTerms}
              setAcceptedTerms={setAcceptedTerms}
              status={status}
              canSubmit={canSubmit}
              onSubmit={handleSubmit}
              perMonth={perMonth}
              monthlyTotal={monthlyTotal}
              totalToday={totalToday}
              yearlySavings={yearlySavings}
              renewDate={renewDate}
            />
          ) : (
            <SuccessState
              planName={planData.name}
              totalToday={totalToday}
              billing={billing}
              renewDate={renewDate}
              email={email}
            />
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

type FormProps = {
  plan: PlanId;
  planData: (typeof PLANS)[PlanId];
  billing: Billing;
  setBilling: (b: Billing) => void;
  email: string;
  setEmail: (v: string) => void;
  fullName: string;
  setFullName: (v: string) => void;
  cardNumber: string;
  setCardNumber: (v: string) => void;
  expiry: string;
  setExpiry: (v: string) => void;
  cvc: string;
  setCvc: (v: string) => void;
  cardholder: string;
  setCardholder: (v: string) => void;
  country: string;
  setCountry: (v: string) => void;
  postal: string;
  setPostal: (v: string) => void;
  acceptedTerms: boolean;
  setAcceptedTerms: (v: boolean) => void;
  status: "idle" | "processing" | "success";
  canSubmit: boolean;
  onSubmit: (e: React.FormEvent) => void;
  perMonth: number;
  monthlyTotal: number;
  totalToday: number;
  yearlySavings: number;
  renewDate: string;
};

function CheckoutForm(p: FormProps) {
  return (
    <>
      <Link
        to="/pricing"
        preload="intent"
        preloadDelay={0}
        className="inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to pricing
      </Link>

      <div className="mt-6 max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-1 text-xs font-medium text-ink-soft backdrop-blur">
          <Lock className="h-3 w-3" /> Secure checkout
        </span>
        <h1 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl">
          You're one step from your next{" "}
          <span className="font-serif-italic">viral hook</span>
        </h1>
        <p className="mt-3 text-ink-soft md:text-lg">
          Secure checkout. Cancel anytime. No hidden fees.
        </p>
      </div>

      <form
        onSubmit={p.onSubmit}
        className="mt-10 grid gap-6 lg:grid-cols-3 lg:gap-8"
      >
        {/* LEFT — form */}
        <div className="space-y-6 lg:col-span-2">
          {/* Billing cycle */}
          <FormCard
            step="A"
            title="Billing cycle"
            description="Switch anytime — yearly saves you 20%."
          >
            <div
              role="tablist"
              aria-label="Billing period"
              className="inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1 shadow-soft"
            >
              {(
                [
                  { v: "monthly", label: "Monthly" },
                  { v: "yearly", label: "Yearly · -20%" },
                ] as const
              ).map((opt) => {
                const active = opt.v === p.billing;
                return (
                  <button
                    key={opt.v}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => p.setBilling(opt.v)}
                    className={`rounded-full px-5 py-1.5 text-sm font-medium transition-all ${
                      active
                        ? "gradient-brand text-white shadow-soft"
                        : "text-ink-soft hover:text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </FormCard>

          {/* Contact */}
          <FormCard step="B" title="Contact" description="Receipt and account access.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" htmlFor="email">
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={p.email}
                  onChange={(e) => p.setEmail(e.target.value)}
                />
              </Field>
              <Field label="Full name" htmlFor="fullName">
                <Input
                  id="fullName"
                  required
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  value={p.fullName}
                  onChange={(e) => p.setFullName(e.target.value)}
                />
              </Field>
            </div>
          </FormCard>

          {/* Payment */}
          <FormCard
            step="C"
            title="Payment"
            description="Encrypted in transit. We never store full card numbers."
            icon={<CreditCard className="h-4 w-4" />}
          >
            <div className="space-y-4">
              <Field label="Card number" htmlFor="cardNumber">
                <div className="relative">
                  <Input
                    id="cardNumber"
                    required
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    value={p.cardNumber}
                    onChange={(e) => p.setCardNumber(formatCardNumber(e.target.value))}
                    className="pr-24"
                  />
                  <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1.5 text-[10px] font-semibold text-ink-soft">
                    <CardBrandPill>VISA</CardBrandPill>
                    <CardBrandPill>MC</CardBrandPill>
                    <CardBrandPill>AMEX</CardBrandPill>
                  </div>
                </div>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Expiry (MM/YY)" htmlFor="expiry">
                  <Input
                    id="expiry"
                    required
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="08/27"
                    value={p.expiry}
                    onChange={(e) => p.setExpiry(formatExpiry(e.target.value))}
                  />
                </Field>
                <Field label="CVC" htmlFor="cvc">
                  <Input
                    id="cvc"
                    required
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    maxLength={4}
                    value={p.cvc}
                    onChange={(e) =>
                      p.setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))
                    }
                  />
                </Field>
              </div>

              <Field label="Cardholder name" htmlFor="cardholder">
                <Input
                  id="cardholder"
                  required
                  autoComplete="cc-name"
                  placeholder="Name on card"
                  value={p.cardholder}
                  onChange={(e) => p.setCardholder(e.target.value)}
                />
              </Field>
            </div>
          </FormCard>

          {/* Billing address */}
          <FormCard step="D" title="Billing address" description="Used for tax and receipts.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Country" htmlFor="country">
                <select
                  id="country"
                  required
                  value={p.country}
                  onChange={(e) => p.setCountry(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm"
                >
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="GB">United Kingdom</option>
                  <option value="AU">Australia</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                  <option value="IN">India</option>
                  <option value="BR">Brazil</option>
                  <option value="OTHER">Other</option>
                </select>
              </Field>
              <Field label="Postal code" htmlFor="postal">
                <Input
                  id="postal"
                  required
                  autoComplete="postal-code"
                  placeholder="94103"
                  value={p.postal}
                  onChange={(e) => p.setPostal(e.target.value)}
                />
              </Field>
            </div>
          </FormCard>

          {/* Terms + cancel */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-soft">
              <input
                type="checkbox"
                checked={p.acceptedTerms}
                onChange={(e) => p.setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-input"
                required
              />
              <span>
                I agree to the{" "}
                <a href="#" className="text-foreground underline underline-offset-2">
                  Terms
                </a>{" "}
                and{" "}
                <a href="#" className="text-foreground underline underline-offset-2">
                  Privacy Policy
                </a>
                . You can cancel anytime.
              </span>
            </label>

            <Button asChild variant="ghost" size="sm" className="self-start sm:self-auto">
              <Link to="/pricing" preload="intent" preloadDelay={0}>
                Cancel
              </Link>
            </Button>
          </div>
        </div>

        {/* RIGHT — summary */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-border bg-surface p-6 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                  Your plan
                </p>
                <h2 className="mt-1 text-xl font-bold">
                  ViralityHub {p.planData.name}
                </h2>
                <p className="mt-1 text-sm text-ink-soft">{p.planData.tagline}</p>
              </div>
              {p.planData.badge && (
                <span className="shrink-0 rounded-full gradient-brand px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white shadow-soft">
                  {p.planData.badge}
                </span>
              )}
            </div>

            <ul className="mt-5 space-y-2.5 text-sm">
              {p.planData.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full gradient-brand text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  <span className="text-foreground">{f}</span>
                </li>
              ))}
            </ul>

            <div className="my-5 h-px bg-border" />

            <div className="space-y-2 text-sm">
              <Row
                label={`Subtotal (${p.billing === "yearly" ? "12 mo" : "1 mo"})`}
                value={`$${p.billing === "yearly" ? p.monthlyTotal * 12 : p.monthlyTotal}`}
              />
              {p.billing === "yearly" && (
                <Row
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      <BadgePercent className="h-3.5 w-3.5" />
                      Yearly discount (20%)
                    </span>
                  }
                  value={`-$${p.yearlySavings}`}
                  emphasis="positive"
                />
              )}
            </div>

            <div className="my-5 h-px bg-border" />

            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-soft">
                  Total today
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight">
                  ${p.totalToday}
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  ${p.perMonth}/mo · renews {p.renewDate}
                </p>
              </div>
            </div>

            <Button
              type="submit"
              disabled={!p.canSubmit}
              className="mt-6 h-11 w-full gradient-brand text-white shadow-soft transition-transform hover:scale-[1.01] disabled:opacity-60 disabled:hover:scale-100"
            >
              {p.status === "processing" ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner /> Processing…
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  Complete purchase
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>

            <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-ink-soft">
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3" /> SSL encrypted
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" /> PCI compliant
              </span>
            </div>
            <p className="mt-2 text-center text-[11px] text-ink-soft">
              Cancel anytime — no questions asked.
            </p>
          </div>
        </aside>
      </form>
    </>
  );
}

function FormCard({
  step,
  title,
  description,
  icon,
  children,
}: {
  step: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-soft">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full gradient-brand text-xs font-bold text-white">
          {step}
        </span>
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold">
            {icon}
            {title}
          </h3>
          {description && (
            <p className="mt-0.5 text-sm text-ink-soft">{description}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-xs font-medium text-ink-soft">
        {label}
      </Label>
      {children}
    </div>
  );
}

function Row({
  label,
  value,
  emphasis,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  emphasis?: "positive";
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-soft">{label}</span>
      <span
        className={
          emphasis === "positive" ? "font-medium text-emerald-600" : "font-medium"
        }
      >
        {value}
      </span>
    </div>
  );
}

function CardBrandPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded border border-border bg-surface px-1.5 py-0.5">
      {children}
    </span>
  );
}

function Spinner() {
  return (
    <span
      aria-hidden
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
    />
  );
}

function SuccessState({
  planName,
  totalToday,
  billing,
  renewDate,
  email,
}: {
  planName: string;
  totalToday: number;
  billing: Billing;
  renewDate: string;
  email: string;
}) {
  return (
    <div className="mx-auto max-w-2xl py-10 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full gradient-brand text-white shadow-lift">
        <Check className="h-8 w-8" strokeWidth={3} />
      </div>
      <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-1 text-xs font-medium text-ink-soft backdrop-blur">
        <Sparkles className="h-3 w-3" /> Subscription active
      </span>
      <h1 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl">
        Welcome to{" "}
        <span className="font-serif-italic">ViralityHub {planName}</span>
      </h1>
      <p className="mt-3 text-ink-soft md:text-lg">
        We've sent a receipt {email ? <>to <span className="text-foreground">{email}</span></> : "to your email"}. Your account is ready.
      </p>

      <div className="mx-auto mt-8 max-w-md rounded-2xl border border-border bg-surface p-6 text-left shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
          Receipt
        </p>
        <div className="mt-3 space-y-2 text-sm">
          <Row label="Plan" value={`ViralityHub ${planName}`} />
          <Row
            label="Billing"
            value={billing === "yearly" ? "Yearly" : "Monthly"}
          />
          <Row label="Charged today" value={`$${totalToday}`} />
          <Row label="Next renewal" value={renewDate} />
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button
          disabled
          className="h-11 px-6 gradient-brand text-white shadow-soft disabled:opacity-70"
        >
          <span className="inline-flex items-center gap-2">
            Go to dashboard
            <ArrowRight className="h-4 w-4" />
          </span>
        </Button>
        <Button asChild variant="outline" className="h-11 px-6">
          <Link to="/" preload="intent" preloadDelay={0}>
            Back to home
          </Link>
        </Button>
      </div>
      <p className="mt-3 text-xs text-ink-soft">
        Dashboard coming soon — we'll email you the moment it's live.
      </p>
    </div>
  );
}
