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

async function main() {
  const entry = join(BUILD_DIR, "index.html");
  if (!existsSync(entry)) {
    throw new Error(
      "build/index.html is missing — run `vite build` before prerendering",
    );
  }

  const template = readFileSync(entry, "utf8");

  const routes = await withSeoModules(
    async ({ prerenderRoutes, applySeoHead, htmlFileForPath, renderRedirects }) => {
      const all = prerenderRoutes();

      for (const route of all) {
        const file = join(BUILD_DIR, htmlFileForPath(route.path));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, applySeoHead(template, route), "utf8");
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
