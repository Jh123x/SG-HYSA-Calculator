#!/usr/bin/env node
/**
 * Shared loader for scripts that need the bank registry.
 *
 * The registry is TypeScript, so we load it through Vite's SSR module runner
 * (the same approach as the walkthrough and optimize-table scripts). This
 * keeps `src/banks` as the single source of truth for SEO scripts instead of
 * re-parsing a TS file with a regex.
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Start Vite, load the registry, then hand it to `fn`. The server is always
 * closed, even when `fn` throws.
 */
export async function withBankRegistry(fn) {
  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false },
  });

  try {
    const { bankRegistry } = await server.ssrLoadModule("/src/banks/index.ts");
    return await fn(bankRegistry);
  } finally {
    await server.close();
  }
}

/**
 * Load the bank registry, article metadata and the static route list in one
 * Vite SSR session. Used by the sitemap, llms.txt and docs-check scripts.
 */
export async function withSiteModules(fn) {
  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false },
  });

  try {
    const { bankRegistry } = await server.ssrLoadModule("/src/banks/index.ts");
    const { ARTICLES } = await server.ssrLoadModule("/src/data/articles.ts");
    const { STATIC_ROUTES } = await server.ssrLoadModule(
      "/src/seo/staticRoutes.ts",
    );
    return await fn({ bankRegistry, articles: ARTICLES, staticRoutes: STATIC_ROUTES });
  } finally {
    await server.close();
  }
}

/**
 * Load the registry-derived rate-history dataset and its serializers in one
 * Vite SSR session. Used by `scripts/generate-rate-history.mjs`.
 */
export async function withRateHistoryModules(fn) {
  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false },
  });

  try {
    const { bankRegistry } = await server.ssrLoadModule("/src/banks/index.ts");
    const rateHistory = await server.ssrLoadModule(
      "/src/data/rateHistory.ts",
    );
    return await fn({ bankRegistry, ...rateHistory });
  } finally {
    await server.close();
  }
}

/**
 * Load the SEO route manifest and the prerender helpers in one Vite SSR
 * session. Used by `scripts/prerender-seo.mjs` after `vite build`.
 */
export async function withSeoModules(fn) {
  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false },
  });

  try {
    const routes = await server.ssrLoadModule("/src/seo/route-manifest.ts");
    const prerender = await server.ssrLoadModule("/src/seo/prerender.ts");
    const { STATIC_ROUTES } = await server.ssrLoadModule(
      "/src/seo/staticRoutes.ts",
    );
    return await fn({
      ...routes,
      ...prerender,
      staticRoutes: STATIC_ROUTES,
    });
  } finally {
    await server.close();
  }
}
