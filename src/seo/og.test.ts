import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { bankRegistry } from "@/banks";
import { prerenderRoutes } from "./route-manifest";
import { accountSeo, homeSeo } from "./routes";
import { renderSeoHead } from "./prerender";
import {
    DEFAULT_OG_IMAGE,
    OG_IMAGE_HEIGHT,
    OG_IMAGE_WIDTH,
    SITE_LONG_NAME,
    SITE_URL,
} from "./site";
import { applySeo } from "./useSeo";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function readPngSize(file: string): { width: number; height: number } {
    const buffer = readFileSync(file);
    expect([...buffer.subarray(0, 8)]).toEqual(PNG_SIGNATURE);
    const view = new DataView(
        buffer.buffer,
        buffer.byteOffset,
        buffer.byteLength,
    );
    return {
        width: view.getUint32(16),
        height: view.getUint32(20),
    };
}

function fileForCard(url: string): string {
    const pathname = new URL(url).pathname;
    return resolve("public", pathname.replace(/^\/+/, ""));
}

describe("Open Graph cards", () => {
    it("gives the homepage the site-wide 1200x630 card", () => {
        const seo = homeSeo([]);

        expect(seo.ogImage).toEqual(DEFAULT_OG_IMAGE);
        expect(seo.ogImage?.width).toBe(1200);
        expect(seo.ogImage?.height).toBe(630);
        expect(seo.ogImage?.url).toBe(`${SITE_URL}/og/default.png`);
    });

    it("gives every account its own 1200x630 card", () => {
        for (const account of bankRegistry.accounts) {
            const path = bankRegistry.getAccountPath(account.slug);
            expect(path).toBeDefined();
            if (!path) continue;

            const seo = accountSeo(account, path);
            expect(seo.ogImage?.url).toBe(
                `${SITE_URL}/og/${account.slug}.png`,
            );
            expect(seo.ogImage?.width).toBe(OG_IMAGE_WIDTH);
            expect(seo.ogImage?.height).toBe(OG_IMAGE_HEIGHT);
            expect(seo.ogImage?.alt).toContain(account.name);
        }
    });

    it("ships an existing 1200x630 PNG for every prerendered route", () => {
        for (const route of prerenderRoutes()) {
            const image = route.ogImage ?? DEFAULT_OG_IMAGE;
            const file = fileForCard(image.url);

            expect(existsSync(file), `missing card: ${file}`).toBe(true);
            expect(readPngSize(file), `wrong size: ${file}`).toEqual({
                width: OG_IMAGE_WIDTH,
                height: OG_IMAGE_HEIGHT,
            });
        }
    });

    it("records a content and image hash for every generated card", () => {
        const manifest = JSON.parse(
            readFileSync("public/og/manifest.json", "utf8"),
        ) as {
            version: number;
            cards: {
                file: string;
                contentHash: string;
                imageSha256: string;
                width: number;
                height: number;
            }[];
        };

        expect(manifest.version).toBe(1);
        expect(manifest.cards).toHaveLength(bankRegistry.accounts.length + 1);

        const files = new Set(manifest.cards.map((card) => card.file));
        expect(files.has("default.png")).toBe(true);
        for (const account of bankRegistry.accounts) {
            expect(files.has(`${account.slug}.png`)).toBe(true);
        }
        for (const card of manifest.cards) {
            expect(card.contentHash).toMatch(/^[0-9a-f]{64}$/);
            expect(card.imageSha256).toMatch(/^[0-9a-f]{64}$/);
            expect(card.width).toBe(OG_IMAGE_WIDTH);
            expect(card.height).toBe(OG_IMAGE_HEIGHT);
        }
    });

    it("writes og:image, dimensions, alt and twitter:card from applySeo", () => {
        document.head.innerHTML = "";
        applySeo({
            title: "Test title",
            description: "Test description",
            path: "/history",
            ogImage: {
                url: `${SITE_URL}/og/test.png`,
                width: 1200,
                height: 630,
                alt: "Test card",
            },
        });

        expect(
            document.head
                .querySelector('meta[property="og:image"]')
                ?.getAttribute("content"),
        ).toBe(`${SITE_URL}/og/test.png`);
        expect(
            document.head
                .querySelector('meta[property="og:image:width"]')
                ?.getAttribute("content"),
        ).toBe("1200");
        expect(
            document.head
                .querySelector('meta[property="og:image:height"]')
                ?.getAttribute("content"),
        ).toBe("630");
        expect(
            document.head
                .querySelector('meta[property="og:image:alt"]')
                ?.getAttribute("content"),
        ).toBe("Test card");
        expect(
            document.head
                .querySelector('meta[property="og:image:type"]')
                ?.getAttribute("content"),
        ).toBe("image/png");
        expect(
            document.head
                .querySelector('meta[property="og:image:secure_url"]')
                ?.getAttribute("content"),
        ).toBe(`${SITE_URL}/og/test.png`);
        expect(
            document.head
                .querySelector('meta[property="og:url"]')
                ?.getAttribute("content"),
        ).toBe(`${SITE_URL}/history`);
        expect(
            document.head
                .querySelector('meta[property="og:site_name"]')
                ?.getAttribute("content"),
        ).toBe(SITE_LONG_NAME);
        expect(
            document.head
                .querySelector('meta[property="og:locale"]')
                ?.getAttribute("content"),
        ).toBe("en_SG");
        expect(
            document.head
                .querySelector('meta[name="twitter:card"]')
                ?.getAttribute("content"),
        ).toBe("summary_large_image");
        expect(
            document.head
                .querySelector('meta[name="twitter:image"]')
                ?.getAttribute("content"),
        ).toBe(`${SITE_URL}/og/test.png`);
        expect(
            document.head
                .querySelector('meta[name="twitter:image:src"]')
                ?.getAttribute("content"),
        ).toBe(`${SITE_URL}/og/test.png`);
    });

    it("falls back to the site-wide card in the prerendered head", () => {
        const html = renderSeoHead({
            title: "History & changes",
            description: "Dated rate changes for every tracked account.",
            path: "/history",
        });

        expect(html).toContain(
            `<meta property="og:image" content="${DEFAULT_OG_IMAGE.url}" />`,
        );
        expect(html).toContain('<meta property="og:image:type" content="image/png" />');
        expect(html).toContain('<meta property="og:image:width" content="1200" />');
        expect(html).toContain('<meta property="og:image:height" content="630" />');
        expect(html).toContain(
            `<meta property="og:image:secure_url" content="${DEFAULT_OG_IMAGE.url}" />`,
        );
        expect(html).toContain(
            `<meta property="og:site_name" content="${SITE_LONG_NAME}" />`,
        );
        expect(html).toContain('<meta property="og:locale" content="en_SG" />');
        expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
        expect(html).toContain(
            `<meta name="twitter:image:src" content="${DEFAULT_OG_IMAGE.url}" />`,
        );
    });

    it("uses the account card in the prerendered head", () => {
        const account = bankRegistry.accounts[0];
        const path = bankRegistry.getAccountPath(account.slug);
        expect(path).toBeDefined();
        if (!path) return;

        const seo = accountSeo(account, path);
        const html = renderSeoHead(seo);
        expect(html).toContain(
            `<meta property="og:image" content="${seo.ogImage?.url}" />`,
        );
        expect(html).toContain(
            `<meta name="twitter:image" content="${seo.ogImage?.url}" />`,
        );
    });

    it("keeps the static homepage fallback pointing at the default card", () => {
        const html = readFileSync("index.html", "utf8");
        expect(html).toContain(
            '<meta property="og:image" content="https://hysa.jh123x.com/og/default.png" />',
        );
        expect(html).toContain('<meta property="og:image:type" content="image/png" />');
        expect(html).toContain('<meta property="og:image:width" content="1200" />');
        expect(html).toContain('<meta property="og:image:height" content="630" />');
        expect(html).toContain(
            '<meta property="og:image:secure_url" content="https://hysa.jh123x.com/og/default.png" />',
        );
        expect(html).toContain(
            '<meta property="og:site_name" content="SG High Yield Savings Account Calculator" />',
        );
        expect(html).toContain('<meta property="og:locale" content="en_SG" />');
        expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
        expect(html).toContain(
            '<meta name="twitter:image:src" content="https://hysa.jh123x.com/og/default.png" />',
        );
    });

    it("keeps the required footer and banned wording out of the template", () => {
        const template = readFileSync("scripts/og/template.html", "utf8");

        expect(template).toContain(
            "hysa.jh123x.com · Not affiliated with any bank · Not financial advice",
        );
        expect(template).not.toMatch(/\bbest\b/i);
        expect(template).not.toMatch(/\bguaranteed\b/i);
        expect(template).not.toMatch(/\brisk[-\s]?free\b/i);
    });
});
