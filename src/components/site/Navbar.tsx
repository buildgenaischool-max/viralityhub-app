import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const links = [
  { to: "/", label: "Home" },
  { to: "/features", label: "Features" },
  { to: "/how-it-works", label: "How it Works" },
  { to: "/workflow", label: "Workflow" },
  { to: "/pricing", label: "Pricing" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`sticky top-0 z-50 transition-all ${
        scrolled
          ? "border-b border-border/60 bg-background/70 backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 rounded-full border border-border/70 bg-surface/80 p-1 shadow-soft md:flex">
          {links.map((l) => {
            const active = location.pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                preload="intent"
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  active
                    ? "gradient-brand text-white shadow-soft"
                    : "text-ink-soft hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/login"
            preload="intent"
            className="rounded-full px-4 py-2 text-sm font-medium text-ink-soft hover:text-foreground"
          >
            Login
          </Link>
          <Link
            to="/signup"
            preload="intent"
            className="rounded-full gradient-brand px-5 py-2 text-sm font-semibold text-white shadow-soft transition-transform hover:scale-[1.03]"
          >
            Start Free
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-surface md:hidden">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-5 py-4">
            {links.map((l) => {
              const active = location.pathname === l.to;
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  preload="intent"
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    active ? "gradient-brand text-white" : "text-foreground hover:bg-muted"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            <div className="mt-2 flex items-center gap-2">
              <Link
                to="/login"
                preload="intent"
                className="flex-1 rounded-full border border-border px-4 py-2 text-center text-sm font-medium"
              >
                Login
              </Link>
              <Link
                to="/signup"
                preload="intent"
                className="flex-1 rounded-full gradient-brand px-4 py-2 text-center text-sm font-semibold text-white"
              >
                Start Free
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
