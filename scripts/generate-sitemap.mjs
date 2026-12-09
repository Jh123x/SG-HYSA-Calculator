#!/usr/bin/env node
/**
 * Regenerates public/sitemap.xml from the bank registry.
 *
 * Usage:
 *   node scripts/generate-sitemap.mjs
 *   npm run generate-sitemap
 */

import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, withSiteModules } from "./bank-registry.mjs";

const STATIC_PATHS = [
  { path: "/", priority: "1.0" },
  { path: "/high-yield-savings-account-singapore", priority: "0.9" },
  { path: "/articles", priority: "0.8" },
  { path: "/compare", priority: "0.7" },
  { path: "/changelog", priority: "0.6" },
  { path: "/lookup", priority: "0.6" },
  { path: "/history", priority: "0.9" },
  { path: "/faq", priority: "0.8" },
  { path: "/tiers", priority: "0.7" },
  { path: "/optimize", priority: "0.8" },
  { path: "/walkthrough", priority: "0.7" },
  { path: "/legal", priority: "0.3" },
];

function generate({ bankRegistry: registry, articles, comparisons }) {
  const today = new Date().toISOString().slice(0, 10);
  const base = "https://hysa.jh123x.com";

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<urlset",
    '    xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '    xmlns:xhtml="http://www.w3.org/1999/xhtml"',
    ">",
  ];

  for (const { path, priority } of STATIC_PATHS) {
    lines.push(
      "    <url>",
      `        <loc>${base}${path}</loc>`,
      `        <lastmod>${today}</lastmod>`,
      "        <changefreq>weekly</changefreq>",
      `        <priority>${priority}</priority>`,
      "    </url>",
    );
  }

  for (const article of articles) {
    lines.push(
      "    <url>",
      `        <loc>${base}/articles/${article.slug}</loc>`,
      `        <lastmod>${article.updatedAt}</lastmod>`,
      "        <changefreq>monthly</changefreq>",
      "        <priority>0.7</priority>",
      "    </url>",
    );
  }

  for (const comparison of comparisons) {
    lines.push(
      "    <url>",
      `        <loc>${base}/compare/${comparison.slug}</loc>`,
      `        <lastmod>${comparison.updatedAt}</lastmod>`,
      "        <changefreq>monthly</changefreq>",
      "        <priority>0.7</priority>",
      "    </url>",
    );
  }

  // Only canonical bank and account pages belong in the sitemap. Legacy
  // /bank/<account-slug> redirects and fuzzy-resolution targets are not pages.
  for (const institution of registry.institutions) {
    lines.push(
      "    <url>",
      `        <loc>${base}${registry.getInstitutionPath(institution)}</loc>`,
      `        <lastmod>${today}</lastmod>`,
      "        <changefreq>weekly</changefreq>",
      "        <priority>0.7</priority>",
      "    </url>",
    );

    for (const account of institution.accounts) {
      const path = registry.getAccountPath(account.slug);
      if (!path) continue;
      lines.push(
        "    <url>",
        `        <loc>${base}${path}</loc>`,
        `        <lastmod>${today}</lastmod>`,
        "        <changefreq>weekly</changefreq>",
        "        <priority>0.8</priority>",
        "    </url>",
      );
    }
  }

  lines.push("</urlset>", "");

  const outPath = resolve(ROOT, "public", "sitemap.xml");
  writeFileSync(outPath, lines.join("\n"), "utf8");
  console.log(
    `sitemap.xml written (${registry.institutions.length} banks, ${registry.accounts.length} accounts, ${articles.length} articles, ${comparisons.length} comparisons)`,
  );
}

await withSiteModules(generate);
