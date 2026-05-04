import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "How does ViralityHub's viral detection work?",
    a: "We continuously monitor the reels of every account you add and benchmark them against the creator's own historical baseline. The moment a video starts outperforming their average, you get an alert — usually within minutes of the spike.",
  },
  {
    q: "Which platforms are supported?",
    a: "Instagram Reels, TikTok and YouTube Shorts at launch. We're rolling out LinkedIn video and Pinterest later this year — both included on every paid plan.",
  },
  {
    q: "Is my data and competitor list private?",
    a: "Yes. Your tracked accounts and generated scripts are encrypted at rest and never shared with other users. We don't notify creators that they're being tracked.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Of course. Plans are month-to-month. Cancel from your dashboard in two clicks — no calls, no retention scripts.",
  },
  {
    q: "Do you offer a free trial?",
    a: "Every paid plan starts with a 14-day free trial. No credit card required to start, full access to features.",
  },
  {
    q: "How accurate is the AI rewrite?",
    a: "The rewriter preserves the structural ingredients that made the original work (hook type, pacing, CTA placement) while adapting language to your niche and tone. Most users ship the second draft as-is.",
  },
];

export function FAQ() {
  return (
    <section>
      <div className="mx-auto max-w-3xl px-5 py-20 md:py-28 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-soft">
            FAQ
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            Questions, <span className="font-serif-italic">answered</span>
          </h2>
        </div>

        <Accordion type="single" collapsible className="mt-10 space-y-3">
          {faqs.map((f, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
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
