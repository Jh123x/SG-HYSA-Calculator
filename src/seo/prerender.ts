/**
 * Build-time prerender helpers.
 *
 * The React app owns metadata at runtime ({@link applySeo}), but the HTML a
 * crawler or social scraper receives before JavaScript runs is the same shell
 * for every URL. `scripts/prerender-seo.mjs` therefore writes one HTML file per
 * canonical route, with this module rendering the per-route `<head>`.
 *
 * The block below must stay byte-for-byte equivalent to what `applySeo` writes
 * so a crawler and a browser see identical metadata.
 */

import { absoluteUrl, DEFAULT_OG_IMAGE, ogUrl, SITE_LONG_NAME } from "./site";
import type { SeoConfig } from "./useSeo";

export const SEO_HEAD_START = "<!-- seo:head:start -->";
export const SEO_HEAD_END = "<!-- seo:head:end -->";

export const ROBOTS_INDEX =
    "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
export const ROBOTS_NOINDEX = "noindex, follow";

export function robotsContent(noindex?: boolean): string {
    return noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX;
}

function escapeText(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function escapeAttribute(value: string): string {
    return escapeText(value).replace(/"/g, "&quot;");
}

/** JSON-LD is valid JSON, but `<` must not terminate the script element. */
function escapeJson(payload: object): string {
    return JSON.stringify(payload)
        .replace(/</g, "\\u003c")
        .replace(/>/g, "\\u003e")
        .replace(/&/g, "\\u0026");
}

/**
 * `<head>` markup for one route, wrapped in the markers the prerenderer
 * replaces. `index.html` ships the same block for the homepage, so a build that
 * is never prerendered still has a valid title, description and canonical.
 */
export function renderSeoHead(config: SeoConfig): string {
    const url = absoluteUrl(config.path);
    const socialUrl = ogUrl(config.path);
    const image = config.ogImage ?? DEFAULT_OG_IMAGE;
    const tags = [
        `<title>${escapeText(config.title)}</title>`,
        `<meta name="description" content="${escapeAttribute(config.description)}" />`,
        `<meta name="robots" content="${robotsContent(config.noindex)}" />`,
        `<meta property="og:type" content="${escapeAttribute(config.ogType ?? "website")}" />`,
        `<meta property="og:site_name" content="${escapeAttribute(SITE_LONG_NAME)}" />`,
        `<meta property="og:locale" content="en_SG" />`,
        `<meta property="og:title" content="${escapeAttribute(config.title)}" />`,
        `<meta property="og:description" content="${escapeAttribute(config.description)}" />`,
        `<meta property="og:url" content="${socialUrl}" />`,
        `<meta property="og:image" content="${escapeAttribute(image.url)}" />`,
        `<meta property="og:image:type" content="image/png" />`,
        `<meta property="og:image:width" content="${image.width}" />`,
        `<meta property="og:image:height" content="${image.height}" />`,
        `<meta property="og:image:alt" content="${escapeAttribute(image.alt)}" />`,
        `<meta property="og:image:secure_url" content="${escapeAttribute(image.url)}" />`,
        `<link rel="canonical" href="${url}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${escapeAttribute(config.title)}" />`,
        `<meta name="twitter:description" content="${escapeAttribute(config.description)}" />`,
        `<meta name="twitter:image" content="${escapeAttribute(image.url)}" />`,
        `<meta name="twitter:image:src" content="${escapeAttribute(image.url)}" />`,
        `<meta name="twitter:image:alt" content="${escapeAttribute(image.alt)}" />`,
    ];

    if (config.structuredData) {
        tags.push(
            `<script type="application/ld+json" data-seo="structured-data">${escapeJson(config.structuredData)}</script>`,
        );
    }

    return [SEO_HEAD_START, ...tags, SEO_HEAD_END].join("\n        ");
}

/**
 * Replace the SEO block in a built HTML document. Throws when the markers are
 * missing, because silently emitting the homepage canonical for a subpage is
 * exactly the bug this is meant to prevent.
 */
export function applySeoHead(html: string, config: SeoConfig): string {
    const start = html.indexOf(SEO_HEAD_START);
    const end = html.indexOf(SEO_HEAD_END);

    if (start === -1 || end === -1 || end < start) {
        throw new Error(
            `index.html is missing the ${SEO_HEAD_START} / ${SEO_HEAD_END} markers`,
        );
    }

    return (
        html.slice(0, start) +
        renderSeoHead(config) +
        html.slice(end + SEO_HEAD_END.length)
    );
}

/** Relative file written for a canonical path. `/` keeps the entry document. */
export function htmlFileForPath(path: string): string {
    if (path === "/") return "index.html";
    const trimmed = path.replace(/^\/+|\/+$/g, "");
    return trimmed ? `${trimmed}.html` : "index.html";
}

/**
 * Netlify `_redirects` rules for the prerendered pages.
 *
 * The per-route rewrites must come before the `/bank/*` and `/articles/*`
 * SPA fallbacks: Netlify applies the first matching rule, and without them
 * every subpage would keep serving the shell (and its homepage canonical).
 */
export function renderRedirects(paths: readonly string[]): string {
    const lines = [
        "# GENERATED by scripts/prerender-seo.mjs — do not edit by hand.",
        "# Regenerated on every `npm run build` from src/seo/route-manifest.ts.",
        "",
        "# Each canonical route is served as its own prerendered document so the",
        "# canonical link, title and structured data match the URL before JS runs.",
        "",
    ];

    for (const path of paths) {
        const file = `/${htmlFileForPath(path)}`;
        lines.push(`${path}  ${file}  200`);
        if (path !== "/") lines.push(`${path}/  ${file}  200`);
    }

    lines.push(
        "",
        "# SPA-only routes: unknown article or account slugs are resolved in-app",
        "# (and render a noindex not-found view) rather than 404ing at the edge.",
        "/articles/*  /index.html  200",
        "/bank/*  /index.html  200",
        "",
        "# Anything else is genuinely missing.",
        "/*  /404.html  404",
        "",
    );

    return lines.join("\n");
}
