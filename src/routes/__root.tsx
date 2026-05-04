import { useEffect } from "react";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ViralityHub — Find viral reels and turn them into scripts" },
      { name: "description", content: "ViralityHub helps creators track competitors, discover viral reels, and rewrite high-performing content into scripts in seconds." },
      { name: "author", content: "ViralityHub" },
      { property: "og:title", content: "ViralityHub — Find viral reels and turn them into scripts" },
      { property: "og:description", content: "ViralityHub helps creators track competitors, discover viral reels, and rewrite high-performing content into scripts in seconds." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@viralityhubapp" },
      { name: "twitter:title", content: "ViralityHub — Find viral reels and turn them into scripts" },
      { name: "twitter:description", content: "ViralityHub helps creators track competitors, discover viral reels, and rewrite high-performing content into scripts in seconds." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/f8cbeeea-5449-4682-8687-3f667388d878/id-preview-523bfc7d--892b0a0b-7e7a-4a4c-ae8a-696a0555be1f.lovable.app-1777876555339.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/f8cbeeea-5449-4682-8687-3f667388d878/id-preview-523bfc7d--892b0a0b-7e7a-4a4c-ae8a-696a0555be1f.lovable.app-1777876555339.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@1,500;1,600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RouteWarmup() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    const routes = [
      "/",
      "/features",
      "/how-it-works",
      "/pricing",
      "/login",
      "/signup",
      "/checkout",
      "/today",
      "/setup",
    ] as const;

    const warm = () => {
      if (cancelled) return;
      for (const to of routes) {
        router.preloadRoute({ to }).catch(() => {});
      }
    };

    const w = window as Window &
      typeof globalThis & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      };

    if (typeof w.requestIdleCallback === "function") {
      w.requestIdleCallback(warm, { timeout: 2000 });
    } else {
      setTimeout(warm, 0);
    }

    return () => {
      cancelled = true;
    };
  }, [router]);

  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <RouteWarmup />
      <Outlet />
    </QueryClientProvider>
  );
}
