import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" preload="intent" preloadDelay={0} className={`flex items-center gap-2 ${className}`}>
      <span className="relative flex h-8 w-8 items-center justify-center">
        <span className="absolute inset-0 rounded-xl gradient-brand opacity-90" />
        <svg
          viewBox="0 0 24 24"
          className="relative h-4 w-4 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M5 4l7 16 7-16" />
        </svg>
      </span>
      <span className="text-lg font-bold tracking-tight text-foreground">ViralityHub</span>
    </Link>
  );
}
