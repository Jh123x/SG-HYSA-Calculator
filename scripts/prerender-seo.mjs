#!/usr/bin/env node
/**
 * Prerenders one HTML file per canonical route after `vite build`.
 *
 * The app is a client-rendered SPA, so the HTML a crawler or social scraper
 * receives is the same shell for every URL unless we say otherwise. Without
 * this step every subpage was served with the homepage's canonical link —
 * `https://hysa.jh123x.com/` — which tells Google the subpages are duplicates.
 *
 * This script writes `build/<route>.html` with the route's own title,
 * description, canonical, Open Graph tags and JSON-LD (rendered from the same
 * `src/seo/routes.ts` manifest React uses), then regenerates `build/_redirects`
 * so Netlify serves each file at its clean URL.
 *
 * Usage:
 *   node scripts/prerender-seo.mjs   # after `vite build` (see `npm run build`)
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ROOT, withSeoModules } from "./bank-registry.mjs";

const BUILD_DIR = join(ROOT, "build");

/**
 * Lazy page chunk that renders each route. Preloading it from the prerendered
 * HTML lets the browser fetch the page code while the entry bundle is still
 * downloading, instead of waiting for React to boot and *then* discovering the
 * dynamic import (one extra round trip on every first visit).
 */
function sourceForPath(path) {
  if (path === "/") return "src/pages/CurrentRatesTab.tsx";
  if (path === "/history") return "src/pages/HistoryTab.tsx";
  if (path === "/faq") return "src/pages/FaqPage.tsx";
  if (path === "/optimize") return "src/pages/OptimizePage.tsx";
  if (path === "/tiers") return "src/pages/TiersPage.tsx";
  if (path === "/lookup") return "src/pages/LookupPage.tsx";
  if (path === "/legal") return "src/pages/LegalPage.tsx";
  if (path === "/articles") return "src/pages/ArticlesPage.tsx";
  if (path.startsWith("/articles/")) return "src/pages/ArticlePage.tsx";
  if (path === "/compare") return "src/pages/CompareIndexPage.tsx";
  if (path.startsWith("/compare/")) return "src/pages/ComparisonPage.tsx";
  if (path === "/high-yield-savings-account-singapore")
    return "src/pages/HysaGuidePage.tsx";
  // The walkthrough page pulls the Remotion player (~370 kB); prefetching it
  // for everyone would cost more than it saves.
  if (path === "/walkthrough") return null;
  if (path.startsWith("/bank/")) {
    return path.split("/").filter(Boolean).length >= 3
      ? "src/pages/BankDetailPage.tsx"
      : "src/pages/BankRoutePage.tsx";
  }
  return null;
}

function buildPreloadMap(manifest, template) {
  if (!manifest) return () => [];

  const alreadyPreloaded = new Set(
    [...template.matchAll(/rel="modulepreload"[^>]*href="([^"]+)"/g)].map(
      (match) => match[1],
    ),
  );

  const collect = (source, out, seen) => {
    if (!source || seen.has(source)) return;
    seen.add(source);

    const record = manifest[source];
    if (!record) return;

    if (record.file) {
      const href = `/${record.file}`;
      if (!alreadyPreloaded.has(href)) out.add(href);
    }
    for (const imported of record.imports ?? []) {
      if (imported === "index.html") continue;
      collect(imported, out, seen);
    }
  };

  return (path) => {
    const source = sourceForPath(path);
    if (!source) return [];
    const out = new Set();
    collect(source, out, new Set());
    return [...out];
  };
}

function injectPreloads(html, hrefs) {
  if (hrefs.length === 0) return html;
  const links = hrefs
    .map(
      (href) =>
        `<link rel="modulepreload" crossorigin href="${href}" />`,
    )
    .join("\n        ");
  return html.replace("</head>", `        ${links}\n    </head>`);
}

async function main() {
  const entry = join(BUILD_DIR, "index.html");
  if (!existsSync(entry)) {
    throw new Error(
      "build/index.html is missing — run `vite build` before prerendering",
    );
  }

  const template = readFileSync(entry, "utf8");

  const manifestPath = join(BUILD_DIR, ".vite", "manifest.json");
  const manifest = existsSync(manifestPath)
    ? JSON.parse(readFileSync(manifestPath, "utf8"))
    : null;
  const preloadsFor = buildPreloadMap(manifest, template);

  const routes = await withSeoModules(
    async ({ prerenderRoutes, applySeoHead, htmlFileForPath, renderRedirects }) => {
      const all = prerenderRoutes();

      for (const route of all) {
        const file = join(BUILD_DIR, htmlFileForPath(route.path));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(
          file,
          injectPreloads(applySeoHead(template, route), preloadsFor(route.path)),
          "utf8",
        );
      }

      writeFileSync(
        join(BUILD_DIR, "_redirects"),
        renderRedirects(all.map((route) => route.path)),
        "utf8",
      );

      return all;
    },
  );

  console.log(
    `Prerendered ${routes.length} routes into build/ (with generated _redirects)`,
  );
}

await main();
