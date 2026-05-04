import { Check, Minus } from "lucide-react";

type Cell = string | boolean;

const rows: { label: string; values: [Cell, Cell, Cell] }[] = [
  { label: "Competitor accounts", values: ["1", "Up to 10", "Up to 25"] },
  { label: "Reels analyzed per account", values: ["Last 10", "Up to 50", "Up to 100"] },
  { label: "Views, likes, comments", values: [true, true, true] },
  { label: "Engagement % & outlier score", values: [true, true, true] },
  { label: "Basic sort & filters", values: [true, true, true] },
  { label: "Advanced range filters", values: [false, true, true] },
  { label: "Posting insights", values: [false, true, true] },
  { label: "Transcript access", values: [true, true, true] },
  { label: "AI actions", values: ["2–3 / day", "Credits included", "Higher allocation"] },
  { label: "Processing priority", values: ["Standard", "Standard", "Faster / priority"] },
  { label: "Support", values: ["Community", "Email", "Priority email"] },
];

const plans = ["Free", "Creator", "Pro+"] as const;

export function PricingComparisonTable() {
  return (
    <section>
      <div className="mx-auto max-w-[1200px] px-5 py-20 md:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-soft">
            Compare plans
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            Every feature, side by <span className="font-serif-italic">side</span>
          </h2>
          <p className="mt-3 text-ink-soft">
            A complete breakdown so you know exactly what each plan unlocks.
          </p>
        </div>

        {/* Desktop table */}
        <div className="mt-10 hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-soft md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                  Feature
                </th>
                {plans.map((p, i) => (
                  <th
                    key={p}
                    className={`px-6 py-4 text-xs font-semibold uppercase tracking-wide ${
                      i === 1 ? "text-foreground" : "text-ink-soft"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {p}
                      {i === 1 && (
                        <span className="rounded-full gradient-brand px-2 py-0.5 text-[10px] font-semibold normal-case text-white">
                          Popular
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={r.label} className={idx % 2 === 1 ? "bg-muted/20" : ""}>
                  <td className="px-6 py-3.5 font-medium text-foreground">{r.label}</td>
                  {r.values.map((v, i) => (
                    <td
                      key={i}
                      className={`px-6 py-3.5 ${i === 1 ? "text-foreground" : "text-ink-soft"}`}
                    >
                      <CellValue value={v} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="mt-8 grid gap-4 md:hidden">
          {plans.map((p, planIdx) => (
            <div
              key={p}
              className={`rounded-2xl border bg-surface p-5 shadow-soft ${
                planIdx === 1
                  ? "border-transparent [background:linear-gradient(white,white)_padding-box,var(--gradient-brand)_border-box]"
                  : "border-border"
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold">{p}</p>
                {planIdx === 1 && (
                  <span className="rounded-full gradient-brand px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    Popular
                  </span>
                )}
              </div>
              <dl className="mt-4 space-y-3">
                {rows.map((r) => (
                  <div key={r.label} className="flex items-start justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0">
                    <dt className="text-xs text-ink-soft">{r.label}</dt>
                    <dd className="text-right text-sm font-medium text-foreground">
                      <CellValue value={r.values[planIdx]} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CellValue({ value }: { value: Cell }) {
  if (value === true) {
    return (
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full gradient-brand text-white">
        <Check className="h-3 w-3" strokeWidth={3} />
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-border text-ink-soft">
        <Minus className="h-3 w-3" />
      </span>
    );
  }
  return <span>{value}</span>;
}
