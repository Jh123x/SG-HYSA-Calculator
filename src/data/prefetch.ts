// Maps route patterns to lazy module import functions.
// Calling import() primes the browser module cache so that
// React.lazy resolves instantly when the user clicks —
// no Suspense spinner because the chunk is already loaded.

const routeLoaders: Record<string, () => Promise<unknown>> = {
  "/faq": () => import("@/pages/FaqPage"),
  "/tiers": () => import("@/pages/TiersPage"),
  "/optimize": () => import("@/pages/OptimizePage"),
  "/walkthrough": () => import("@/pages/WalkthroughPage"),
  "/history": () => import("@/pages/HistoryTab"),
  "/lookup": () => import("@/pages/LookupPage"),
  "/": () => import("@/pages/CurrentRatesTab"),
  "/bank": () => import("@/pages/BankDetailPage"),
};

/**
 * Prefetch a route's lazy module chunk on hover/mouseenter.
 *
 * The browser module cache deduplicates import() calls for the same
 * specifier, so calling this early (on hover) and again later (when
 * React.lazy resolves the route) is safe and idempotent.
 */
export const prefetchRoute = (path: string): void => {
  // Exact match first
  if (path in routeLoaders) {
    routeLoaders[path]();
    return;
  }
  // Dynamic /bank/<bank>/<account> pattern — same module handles all routes
  if (path.startsWith("/bank/")) {
    routeLoaders["/bank"]();
  }
};

/** Small, frequently-visited chunks that are worth warming during idle time. */
const LIKELY_ROUTES = ["/history", "/faq", "/lookup", "/tiers", "/optimize"];

let prefetchedLikelyRoutes = false;

/**
 * Warm the chunks behind the header navigation once the browser is idle.
 *
 * Hovering already prefetches on desktop, but touch devices never hover: the
 * first tap used to pay the full chunk download + parse. Fetching during idle
 * (after the calculator has painted and the network is quiet) makes the first
 * tap render instantly without competing with the initial load.
 *
 * Skipped when the user has Save-Data enabled or is on a very slow connection.
 */
export const prefetchLikelyRoutes = (): void => {
  if (prefetchedLikelyRoutes || typeof window === "undefined") return;
  prefetchedLikelyRoutes = true;

  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (connection?.saveData) return;
  if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) return;

  const run = () => {
    for (const path of LIKELY_ROUTES) prefetchRoute(path);
  };

  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(run, { timeout: 4000 });
  } else {
    window.setTimeout(run, 2000);
  }
};
