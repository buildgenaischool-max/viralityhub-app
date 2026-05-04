import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Can I switch between plans?",
    a: "Yes, anytime. Upgrades take effect immediately and we prorate the difference. Downgrades take effect at the end of your current billing period.",
  },
  {
    q: "How does yearly billing work?",
    a: "Pick yearly and you get 20% off — billed once at signup ($180/year for Creator, $372/year for Pro+). It works out to $15/mo and $31/mo respectively.",
  },
  {
    q: "What happens if I hit my plan limits?",
    a: "ViralityHub never silently charges you. You'll see a clear notice when you approach a limit, and you can either upgrade your plan or buy a credit add-on pack.",
  },
  {
    q: "Do unused credits roll over?",
    a: "Credits are allocated each billing period and reset on renewal. Add-on credits you purchase separately stay in your account until you use them, as long as your plan is active.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Of course. Cancel from your dashboard in two clicks — no calls, no retention scripts. You keep access until the end of the period you've already paid for.",
  },
  {
    q: "Do you offer refunds?",
    a: "We offer a 7-day money-back guarantee on all paid plans. After that, you can cancel anytime and you won't be billed again, but we don't issue partial refunds for the current period.",
  },
];

export function BillingFAQ() {
  return (
    <section>
      <div className="mx-auto max-w-3xl px-5 py-20 md:py-24 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-soft">
            Billing FAQ
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            Pricing & billing, <span className="font-serif-italic">explained</span>
          </h2>
        </div>

        <Accordion type="single" collapsible className="mt-10 space-y-3">
          {faqs.map((f, i) => (
            <AccordionItem
              key={i}
              value={`bill-${i}`}
              className="rounded-2xl border border-border bg-surface px-5 shadow-soft"
            >
              <AccordionTrigger className="text-left text-base font-semibold hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-ink-soft">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
