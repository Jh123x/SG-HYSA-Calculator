import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { prerenderRoutes } from "./route-manifest";
import {
    applySeoHead,
    htmlFileForPath,
    renderRedirects,
    renderSeoHead,
    SEO_HEAD_END,
    SEO_HEAD_START,
} from "./prerender";
import { absoluteUrl, SITE_URL } from "./site";

const read = (path: string): string => readFileSync(path, "utf8");

describe("canonical route manifest", () => {
    const routes = prerenderRoutes();

    it("describes every route exactly once with a clean path", () => {
        const paths = routes.map((route) => route.path);
        expect(new Set(paths).size).toBe(paths.length);

        for (const path of paths) {
            expect(path.startsWith("/")).toBe(true);
            if (path !== "/") expect(path).not.toMatch(/\/$/);
            expect(path).not.toMatch(/[?#]/);
        }
    });

    it("covers every sitemap URL", () => {
        const sitemap = read("public/sitemap.xml");
        const urls = sitemap
            .split("<loc>")
            .slice(1)
            .map((chunk) => chunk.slice(0, chunk.indexOf("</loc>")));
        const prerendered = new Set(
            routes.map((route) => absoluteUrl(route.path)),
        );

        expect(urls.length).toBeGreaterThan(0);
        for (const url of urls) {
            expect(prerendered.has(url), `missing prerender for ${url}`).toBe(
                true,
            );
        }
    });

    it("includes the routes users land on from search", () => {
        const paths = routes.map((route) => route.path);
        expect(paths).toEqual(
            expect.arrayContaining([
                "/",
                "/history",
                "/data",
                "/compare",
                "/faq",
                "/optimize",
                "/walkthrough",
                "/tiers",
                "/lookup",
                "/articles",
                "/changelog",
                "/high-yield-savings-account-singapore",
                "/bank/ocbc",
                "/bank/ocbc/360-account",
                "/bank/uob/one-account",
            ]),
        );
    });

    it("gives every route unique, absolute and non-empty metadata", () => {
        const titles = routes.map((route) => route.title);
        expect(new Set(titles).size).toBe(titles.length);

        for (const route of routes) {
            expect(route.title.length).toBeGreaterThan(0);
            expect(route.description.length).toBeGreaterThan(50);
            expect(route.path.startsWith("/")).toBe(true);
            expect(route.structuredData).toBeDefined();
        }
    });

    it("marks article routes as articles", () => {
        const article = routes.find((route) =>
            route.path.startsWith("/articles/"),
        );
        expect(article?.ogType).toBe("article");
    });
});

describe("renderSeoHead", () => {
    it("emits exactly one canonical link matching the route", () => {
        const html = renderSeoHead({
            title: "History & changes",
            description: "Dated rate changes for every tracked account.",
            path: "/history",
        });

        expect(html.match(/rel="canonical"/g)).toHaveLength(1);
        expect(html).toContain(
            `<link rel="canonical" href="${SITE_URL}/history" />`,
        );
        expect(html).toContain(`<meta property="og:url" content="${SITE_URL}/history" />`);
        expect(html).toContain("<title>History &amp; changes</title>");
        expect(html).toContain('content="index, follow');
    });

    it("keeps noindex routes out of the index", () => {
        const html = renderSeoHead({
            title: "Not found",
            description: "Missing page.",
            path: "/missing",
            noindex: true,
        });

        expect(html).toContain('<meta name="robots" content="noindex, follow" />');
        expect(html).not.toContain("application/ld+json");
    });

    it("does not let structured data close the script element", () => {
        const html = renderSeoHead({
            title: "Trap",
            description: "Trap description.",
            path: "/trap",
            structuredData: { name: "</script><script>alert(1)</script>" },
        });

        expect(html).not.toContain("</script><script>");
        expect(html).toContain("\\u003c/script\\u003e");
    });
});

describe("applySeoHead", () => {
    const index = read("index.html");

    it("wraps the shipped defaults in replaceable markers", () => {
        expect(index).toContain(SEO_HEAD_START);
        expect(index).toContain(SEO_HEAD_END);
        expect(index.match(/rel="canonical"/g)).toHaveLength(1);
        expect(index).toContain(
            '<link rel="canonical" href="https://hysa.jh123x.com/" />',
        );
    });

    it("replaces the block for every prerendered route", () => {
        for (const route of prerenderRoutes()) {
            const html = applySeoHead(index, route);
            const expected = absoluteUrl(route.path);

            expect(html.match(/rel="canonical"/g)).toHaveLength(1);
            expect(html).toContain(`<link rel="canonical" href="${expected}" />`);
            expect(html).toContain(`<meta property="og:url" content="${expected}" />`);
            expect(html.match(/<!-- seo:head:start -->/g)).toHaveLength(1);
            expect(html.match(/<!-- seo:head:end -->/g)).toHaveLength(1);
        }
    });

    it("fails loudly when the markers are missing", () => {
        expect(() =>
            applySeoHead(
                "<html><head><title>No markers</title></head></html>",
                { title: "x", description: "y", path: "/" },
            ),
        ).toThrow(/markers/);
    });
});

describe("htmlFileForPath", () => {
    it("maps routes to build files", () => {
        expect(htmlFileForPath("/")).toBe("index.html");
        expect(htmlFileForPath("/history")).toBe("history.html");
        expect(htmlFileForPath("/bank/ocbc/360-account")).toBe(
            "bank/ocbc/360-account.html",
        );
    });
});

describe("renderRedirects", () => {
    const paths = prerenderRoutes().map((route) => route.path);
    const redirects = renderRedirects(paths);

    it("serves every canonical route from its prerendered file", () => {
        for (const path of paths) {
            const file = `/${htmlFileForPath(path)}`;
            expect(redirects).toMatch(
                new RegExp(`^${escapeRegExp(path)}\\s+${escapeRegExp(file)}\\s+200$`, "m"),
            );
        }
    });

    it("keeps the SPA fallbacks after the per-route rewrites", () => {
        const accountRule = redirects.indexOf("/bank/ocbc  /bank/ocbc.html  200");
        const spaRule = redirects.indexOf("/bank/*  /index.html  200");
        const notFoundRule = redirects.indexOf("/*  /404.html  404");

        expect(accountRule).toBeGreaterThan(-1);
        expect(spaRule).toBeGreaterThan(accountRule);
        expect(notFoundRule).toBeGreaterThan(spaRule);
        expect(redirects.trimEnd().endsWith("/*  /404.html  404")).toBe(true);
    });
});

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
