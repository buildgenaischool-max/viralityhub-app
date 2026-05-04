type Props = {
  caption: string;
};

export function CaptionCard({ caption }: Props) {
  const tokens = caption.split(/(\s+)/);
  return (
    <p className="max-w-prose text-sm leading-relaxed text-foreground/90">
      {tokens.map((t, i) =>
        t.startsWith("#") ? (
          <span key={i} className="font-medium text-brand-pink">
            {t}
          </span>
        ) : (
          <span key={i}>{t}</span>
        ),
      )}
    </p>
  );
}
