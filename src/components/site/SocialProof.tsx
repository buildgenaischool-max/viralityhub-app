const logos = [
  { name: "Slack", svg: <span className="font-bold tracking-tight">slack</span> },
  { name: "Dropbox", svg: <span className="font-bold tracking-tight">Dropbox</span> },
  { name: "Webflow", svg: <span className="font-bold tracking-tight">Webflow</span> },
  { name: "Spotify", svg: <span className="font-bold tracking-tight">Spotify</span> },
  { name: "Motorola", svg: <span className="font-bold tracking-tight">motorola</span> },
  { name: "Notion", svg: <span className="font-bold tracking-tight">Notion</span> },
];

export function SocialProof() {
  return (
    <section className="border-y border-border/60 bg-surface/40">
      <div className="mx-auto max-w-[1200px] px-5 py-10 lg:px-8">
        <p className="text-center text-sm text-ink-soft">
          Trusted by 500+ creators growing faster with ViralityHub
        </p>
        <div className="mt-6 grid grid-cols-3 items-center gap-x-4 gap-y-6 opacity-60 md:grid-cols-6">
          {logos.map((l) => (
            <div key={l.name} className="flex items-center justify-center text-lg text-ink-soft">
              {l.svg}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
