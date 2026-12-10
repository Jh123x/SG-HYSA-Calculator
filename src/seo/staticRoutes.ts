/**
 * Single source of truth for the site's static (non-registry) routes.
 *
 * Every consumer reads this list instead of keeping its own copy:
 *   - `src/App.tsx` renders one `<Route>` per entry and binds a page element
 *     through `Record<StaticRouteId, …>` (a missing page is a `tsc` error),
 *   - `src/seo/staticSeo.ts` maps each id to its canonical tags through
 *     `Record<StaticRouteId, …>` (a missing builder is a `tsc` error),
 *   - `src/seo/route-manifest.ts` feeds them to the prerenderer,
 *   - `scripts/generate-sitemap.mjs` writes the sitemap entries,
 *   - `scripts/check-docs.mjs` asserts the sitemap matches this list,
 *   - `scripts/prerender-seo.mjs` preloads each route's page chunk.
 *
 * Dynamic routes (`/bank/:bankId`, `/bank/:bankId/:accountSegment`,
 * `/articles/:slug`) and registry-derived pages are intentionally absent: the
 * bank registry and the article list own those.
 *
 * This module must stay dependency-free so Node scripts can load it through
 * Vite's SSR runner without pulling React or the SEO content graph.
 */

export type StaticRouteLayout = "tabbed" | "plain";

export interface StaticRouteDefinition {
  /** Stable key used by the App page record and the SEO builder record. */
  readonly id: string;
  /** Canonical path, e.g. `/history`. */
  readonly path: string;
  /** `tabbed` routes render inside `TabbedContent` (inputs + tab switcher). */
  readonly layout: StaticRouteLayout;
  /** `public/sitemap.xml` priority; `null` keeps the route out of the sitemap. */
  readonly sitemapPriority: string | null;
  /** Page chunk to modulepreload; `null` when preloading it costs more than it saves. */
  readonly pageSource: string | null;
}

/**
 * Ordered exactly like `public/sitemap.xml` so regenerating it stays a no-op
 * when nothing changed.
 */
export const STATIC_ROUTES = [
  {
    id: "home",
    path: "/",
    layout: "tabbed",
    sitemapPriority: "1.0",
    pageSource: "src/pages/CurrentRatesTab.tsx",
  },
  {
    id: "guide",
    path: "/high-yield-savings-account-singapore",
    layout: "plain",
    sitemapPriority: "0.9",
    pageSource: "src/pages/HysaGuidePage.tsx",
  },
  {
    id: "articles",
    path: "/articles",
    layout: "plain",
    sitemapPriority: "0.8",
    pageSource: "src/pages/ArticlesPage.tsx",
  },
  {
    id: "changelog",
    path: "/changelog",
    layout: "plain",
    sitemapPriority: "0.6",
    pageSource: "src/pages/ChangelogPage.tsx",
  },
  {
    id: "lookup",
    path: "/lookup",
    layout: "plain",
    sitemapPriority: "0.6",
    pageSource: "src/pages/LookupPage.tsx",
  },
  {
    id: "history",
    path: "/history",
    layout: "tabbed",
    sitemapPriority: "0.9",
    pageSource: "src/pages/HistoryTab.tsx",
  },
  {
    id: "data",
    path: "/data",
    layout: "plain",
    sitemapPriority: "0.8",
    pageSource: "src/pages/DataPage.tsx",
  },
  {
    id: "compare",
    path: "/compare",
    layout: "tabbed",
    sitemapPriority: "0.8",
    pageSource: "src/pages/ComparePage.tsx",
  },
  {
    id: "faq",
    path: "/faq",
    layout: "plain",
    sitemapPriority: "0.8",
    pageSource: "src/pages/FaqPage.tsx",
  },
  {
    id: "tiers",
    path: "/tiers",
    layout: "plain",
    sitemapPriority: "0.7",
    pageSource: "src/pages/TiersPage.tsx",
  },
  {
    id: "optimize",
    path: "/optimize",
    layout: "plain",
    sitemapPriority: "0.8",
    pageSource: "src/pages/OptimizePage.tsx",
  },
  {
    id: "walkthrough",
    path: "/walkthrough",
    layout: "plain",
    sitemapPriority: "0.7",
    // Remotion's player chunk (~370 kB) is lazy-loaded only on this page;
    // preloading it for everyone would cost more than it saves.
    pageSource: null,
  },
  {
    id: "legal",
    path: "/legal",
    layout: "plain",
    sitemapPriority: "0.3",
    pageSource: "src/pages/LegalPage.tsx",
  },
] as const satisfies readonly StaticRouteDefinition[];

export type StaticRoute = (typeof STATIC_ROUTES)[number];
export type StaticRouteId = StaticRoute["id"];
