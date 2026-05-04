import { Link } from "@tanstack/react-router";
import { Twitter, Instagram, Youtube, Linkedin } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 md:grid-cols-5 lg:px-8">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-ink-soft">
            Discover viral reels in your niche and turn them into scripts you can actually use.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {[Twitter, Instagram, Youtube, Linkedin].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="Social link"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-ink-soft transition-colors hover:border-foreground hover:text-foreground"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <FooterCol
          title="Product"
          links={[
            { label: "Features", to: "/features" },
            { label: "How it Works", to: "/how-it-works" },
            { label: "Pricing", to: "/pricing" },
            { label: "Changelog", to: "/" },
          ]}
        />
        <FooterCol
          title="Company"
          links={[
            { label: "About", to: "/" },
            { label: "Blog", to: "/" },
            { label: "Careers", to: "/" },
            { label: "Contact", to: "/" },
          ]}
        />
        <FooterCol
          title="Legal"
          links={[
            { label: "Privacy", to: "/" },
            { label: "Terms", to: "/" },
            { label: "Security", to: "/" },
            { label: "Cookies", to: "/" },
          ]}
        />
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-2 px-5 py-5 text-xs text-ink-soft md:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} ViralityHub, Inc. All rights reserved.</p>
          <p>Crafted for creators worldwide.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; to: "/" | "/features" | "/how-it-works" | "/pricing" }[];
}) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} preload="intent" preloadDelay={0} className="text-sm text-ink-soft transition-colors hover:text-foreground">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
