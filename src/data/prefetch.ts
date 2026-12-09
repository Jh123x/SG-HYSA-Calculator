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
  "/compare": () => import("@/pages/CompareIndexPage"),
  "/compare/:slug": () => import("@/pages/ComparisonPage"),
  "/changelog": () => import("@/pages/ChangelogPage"),
  "/": () => import("@/pages/CurrentRatesTab"),
  "/bank": () => import("@/pages/BankDetailPage"),
};

/**
 * Prefetch a route's lazy module chunk on hover/mouseenter.
 *
 * The browser module cache deduplicates import() calls for the same
 * specifier, so calling this early (on hover) and again later (when
 * React.lazy resolves the route) is safe and idempotent.
 *
 * The returned promise always resolves: a prefetch is an optimization, and a
 * failed or interrupted chunk load must never surface as an unhandled
 * rejection. Navigation will retry the import if the user actually goes
 * there. Returning the settled promise also makes the helper testable.
 */
export const prefetchRoute = (path: string): Promise<void> => {
  const load = (loader: () => Promise<unknown>): Promise<void> =>
    loader().then(
      () => undefined,
      () => undefined,
    );

  // Exact match first
  if (path in routeLoaders) {
    return load(routeLoaders[path]);
  }
  // Dynamic /bank/<bank>/<account> pattern — same module handles all routes
  if (path.startsWith("/bank/")) {
    return load(routeLoaders["/bank"]);
  }
  // Dynamic /compare/<slug> pattern — same module handles all routes
  if (path.startsWith("/compare/")) {
    return load(routeLoaders["/compare/:slug"]);
  }
  return Promise.resolve();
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
 * Returns a cleanup that cancels a still-pending idle callback, so a component
 * that unmounts before the browser idles does not start importing chunks
 * afterwards.
 */
export const prefetchLikelyRoutes = (): (() => void) => {
  if (prefetchedLikelyRoutes || typeof window === "undefined") return () => {};
  prefetchedLikelyRoutes = true;

  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (connection?.saveData) return () => {};
  if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) {
    return () => {};
  }

  const run = () => {
    for (const path of LIKELY_ROUTES) {
      void prefetchRoute(path);
    }
  };

  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(run, { timeout: 4000 });
    return () => window.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(run, 2000);
  return () => window.clearTimeout(id);
};
