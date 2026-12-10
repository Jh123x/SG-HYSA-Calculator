import { beforeEach, describe, expect, it } from "vitest";
import {
    absoluteUrl,
    ARTICLES_DESCRIPTION,
    ARTICLES_TITLE,
    buildAccountItemList,
    buildArticleListStructuredData,
    buildArticleStructuredData,
    buildFaqStructuredData,
    buildGuideStructuredData,
    buildPageStructuredData,
    accountTitle,
    COMPARE_DESCRIPTION,
    COMPARE_TITLE,
    CURRENT_YEAR,
    DATA_DESCRIPTION,
    DATA_TITLE,
    FAQ_DESCRIPTION,
    FAQ_TITLE,
    GUIDE_DESCRIPTION,
    GUIDE_TITLE,
    HISTORY_DESCRIPTION,
    LOOKUP_DESCRIPTION,
    LOOKUP_TITLE,
    HISTORY_TITLE,
    HOME_DESCRIPTION,
    HOME_TITLE,
    LEGAL_DESCRIPTION,
    LEGAL_TITLE,
    OPTIMIZE_DESCRIPTION,
    OPTIMIZE_TITLE,
    SITE_URL,
    WALKTHROUGH_DESCRIPTION,
    WALKTHROUGH_TITLE,
} from "./site";
import { applySeo } from "./useSeo";
import { accountSeo, articlesSeo, changelogSeo, dataSeo } from "./routes";
import {
    buildHomeStructuredData,
    latestRateDate,
    schemaAccounts,
} from "./accounts";
import { bankRegistry } from "@/banks";
import { ARTICLES } from "@/data/articles";
import { FULL_FAQ } from "@/data/faq";
import { todayISO } from "@/logic/dates";

beforeEach(() => {
    document.head.innerHTML = [
        "<title>Default title</title>",
        '<meta name="description" content="default description" />',
        '<meta name="robots" content="index, follow" />',
    ].join("");
});

describe("absoluteUrl", () => {
    it("normalises in-site paths to the canonical origin", () => {
        expect(absoluteUrl("/")).toBe(`${SITE_URL}/`);
        expect(absoluteUrl("history")).toBe(`${SITE_URL}/history`);
        expect(absoluteUrl("/history/")).toBe(`${SITE_URL}/history`);
    });

    it("leaves absolute URLs untouched", () => {
        expect(absoluteUrl("https://example.com/x")).toBe("https://example.com/x");
    });
});

describe("SEO copy", () => {
    const pages = [
        { title: HOME_TITLE, description: HOME_DESCRIPTION },
        { title: HISTORY_TITLE, description: HISTORY_DESCRIPTION },
        { title: DATA_TITLE, description: DATA_DESCRIPTION },
        { title: COMPARE_TITLE, description: COMPARE_DESCRIPTION },
        { title: FAQ_TITLE, description: FAQ_DESCRIPTION },
        { title: GUIDE_TITLE, description: GUIDE_DESCRIPTION },
        { title: ARTICLES_TITLE, description: ARTICLES_DESCRIPTION },
        { title: LOOKUP_TITLE, description: LOOKUP_DESCRIPTION },
        { title: OPTIMIZE_TITLE, description: OPTIMIZE_DESCRIPTION },
        { title: WALKTHROUGH_TITLE, description: WALKTHROUGH_DESCRIPTION },
        { title: LEGAL_TITLE, description: LEGAL_DESCRIPTION },
    ];

    it("keeps titles short enough for search results", () => {
        for (const page of pages) {
            expect(page.title.length).toBeLessThanOrEqual(65);
        }
    });

    it("derives year-sensitive titles from the current year", () => {
        expect(HOME_TITLE).toContain(String(CURRENT_YEAR));
        expect(HOME_DESCRIPTION).toContain(String(CURRENT_YEAR));
        expect(GUIDE_TITLE).toContain(String(CURRENT_YEAR));
    });

    it("keeps descriptions in the useful 110-165 character range", () => {
        for (const page of pages) {
            expect(page.description.length).toBeGreaterThanOrEqual(110);
            expect(page.description.length).toBeLessThanOrEqual(165);
        }
    });

    it("targets the product query in the account title", () => {
        const title = accountTitle("OCBC 360");
        expect(title).toBe("OCBC 360 Interest Rate & Calculator");
        expect(title.length).toBeLessThanOrEqual(60);
    });
});

describe("account page metadata", () => {
    const accountPages = bankRegistry.accounts.map((account) => {
        const path = bankRegistry.getAccountPath(account.slug);
        if (!path) throw new Error(`Missing path for ${account.slug}`);
        return {
            account,
            path,
            seo: accountSeo(account, path),
        };
    });

    it("keeps every account title short and product-focused", () => {
        for (const { account, seo } of accountPages) {
            expect(seo.title).toBe(accountTitle(account.name));
            expect(seo.title).toContain(account.name);
            expect(seo.title.toLowerCase()).toContain("interest rate");
            expect(seo.title.toLowerCase()).toContain("calculator");
            expect(seo.title.length).toBeLessThanOrEqual(60);
        }
    });

    it("gives every account a unique description with the live EIR and rate date", () => {
        const descriptions = accountPages.map(({ seo }) => seo.description);
        expect(new Set(descriptions).size).toBe(descriptions.length);

        for (const { seo } of accountPages) {
            expect(seo.description).toMatch(/interest rate & calculator:/);
            expect(seo.description).toMatch(/\d+\.\d{2}% EIR at S\$[\d,]+/);
            expect(seo.description).toContain("rates as of");
            expect(seo.description.length).toBeLessThanOrEqual(155);
            expect(seo.description.length).toBeGreaterThanOrEqual(110);
        }
    });

    it("keeps comparison intent off account pages", () => {
        for (const { seo, account } of accountPages) {
            const copy = `${seo.title} ${seo.description} ${account.intro}`;
            expect(copy).not.toMatch(/\bbest\b/i);
            expect(copy).not.toMatch(/\bguaranteed\b/i);
            expect(copy).not.toMatch(/\byou should\b/i);
        }
    });
});

describe("account intro copy", () => {
    const intros = bankRegistry.accounts.map((account) => account.intro);

    it("gives every account its own intro", () => {
        expect(new Set(intros).size).toBe(intros.length);
    });

    it("keeps intros rate-free and free of recommendation language", () => {
        for (const intro of intros) {
            expect(intro.length).toBeGreaterThan(100);
            expect(intro).not.toMatch(/\d+(?:\.\d+)?\s*%|\bp\.a\./i);
            expect(intro).not.toMatch(/\bbest\b/i);
            expect(intro).not.toMatch(/\bguaranteed\b/i);
            expect(intro).not.toMatch(/\byou should\b/i);
            expect(intro).not.toMatch(/\brisk[-\s]?free\b/i);
        }
    });

    it("writes two or three sentences per account without reusing one", () => {
        const seen = new Set<string>();
        for (const intro of intros) {
            const sentences = intro
                .split(/[.!?]\s+/)
                .map((sentence) => sentence.trim())
                .filter(Boolean);
            expect(sentences.length).toBeGreaterThanOrEqual(2);
            expect(sentences.length).toBeLessThanOrEqual(3);
            for (const sentence of sentences) {
                expect(
                    seen.has(sentence),
                    `Reused intro sentence: ${sentence}`,
                ).toBe(false);
                seen.add(sentence);
            }
        }
    });
});

describe("structured data", () => {
    it("lists every registered account exactly once", () => {
        const list = buildAccountItemList(schemaAccounts()) as {
            "@type": string;
            numberOfItems: number;
            itemListElement: { name: string; url: string; position: number }[];
        };
        const accountCount = bankRegistry.accounts.length;

        expect(list["@type"]).toBe("ItemList");
        expect(list.numberOfItems).toBe(accountCount);
        expect(list.itemListElement).toHaveLength(accountCount);
        expect(list.itemListElement[0].position).toBe(1);
        for (const item of list.itemListElement) {
            expect(item.url.startsWith(`${SITE_URL}/bank/`)).toBe(true);
            expect(item.name.length).toBeGreaterThan(0);
        }
    });

    it("uses canonical bank/account paths", () => {
        const accounts = schemaAccounts();
        expect(accounts.find((account) => account.name === "UOB One")?.path).toBe(
            "/bank/uob/one-account",
        );
        expect(
            accounts.find((account) => account.name === "Chocolate Finance")?.path,
        ).toBe("/bank/chocolate/savings");
    });

    it("describes the homepage as a website, app and page", () => {
        const home = buildHomeStructuredData() as {
            "@graph": { "@type": string }[];
        };
        const types = home["@graph"].map((node) => node["@type"]);
        expect(types).toEqual(
            expect.arrayContaining([
                "WebSite",
                "Person",
                "WebApplication",
                "WebPage",
                "ItemList",
            ]),
        );
    });

    it("uses a real, non-future date for freshness", () => {
        const date = latestRateDate();
        expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(date <= todayISO()).toBe(true);
    });

    it("builds a citable Dataset with both downloads for /data", () => {
        const seo = dataSeo("2026-11-25");
        const graph = (
            seo.structuredData as {
                "@graph": {
                    "@type": string;
                    dateModified?: string;
                    copyrightNotice?: string;
                    license?: string;
                    distribution?: { contentUrl: string }[];
                }[];
            }
        )["@graph"];
        const dataset = graph.find((node) => node["@type"] === "Dataset");

        expect(seo.path).toBe("/data");
        expect(dataset?.dateModified).toBe("2026-11-25");
        expect(dataset?.license).toBeUndefined();
        expect(dataset?.copyrightNotice).toMatch(/remain with their respective owners/i);
        expect(dataset?.distribution?.map((item) => item.contentUrl)).toEqual([
            `${SITE_URL}/data/rate-history.csv`,
            `${SITE_URL}/data/rate-history.json`,
        ]);
        expect(graph.map((node) => node["@type"])).toEqual(
            expect.arrayContaining(["Dataset", "WebPage", "BreadcrumbList"]),
        );
    });

    it("builds a CollectionPage for the dedicated changelog", () => {
        const seo = changelogSeo("2026-12-08");
        const graph = (
            seo.structuredData as {
                "@graph": { "@type": string; dateModified?: string }[];
            }
        )["@graph"];
        expect(seo.path).toBe("/changelog");
        expect(graph.map((node) => node["@type"])).toEqual(
            expect.arrayContaining(["CollectionPage", "BreadcrumbList"]),
        );
        expect(
            graph.find((node) => node["@type"] === "CollectionPage")
                ?.dateModified,
        ).toBe("2026-12-08");
    });

    it("dates the articles page by its newest article or pinned changelog entry", () => {
        const seo = articlesSeo(ARTICLES, "2027-01-01");
        const graph = (
            seo.structuredData as {
                "@graph": { "@type": string; dateModified?: string }[];
            }
        )["@graph"];
        expect(
            graph.find((node) => node["@type"] === "CollectionPage")
                ?.dateModified,
        ).toBe("2027-01-01");
    });

    it("emits a visible FAQPage for the FAQ entries", () => {
        const faq = buildFaqStructuredData(FULL_FAQ) as {
            "@graph": { "@type": string; mainEntity?: unknown[] }[];
        };
        const faqNode = faq["@graph"].find((node) => node["@type"] === "FAQPage");
        expect(faqNode).toBeDefined();
        expect(faqNode!.mainEntity).toHaveLength(FULL_FAQ.length);
    });

    it("builds an Article and visible FAQPage for the HYSA guide", () => {
        const faq = [{ question: "Q1?", answer: "A1." }];
        const guide = buildGuideStructuredData({
            title: GUIDE_TITLE,
            description: GUIDE_DESCRIPTION,
            path: "/high-yield-savings-account-singapore",
            datePublished: "2026-12-04",
            dateModified: "2026-12-04",
            faqEntries: faq,
            accounts: schemaAccounts(),
        }) as { "@graph": { "@type": string; mainEntity?: unknown[] }[] };

        const types = guide["@graph"].map((node) => node["@type"]);
        expect(types).toEqual(
            expect.arrayContaining([
                "Organization",
                "Person",
                "Article",
                "FAQPage",
                "WebPage",
                "BreadcrumbList",
                "ItemList",
            ]),
        );

        const faqNode = guide["@graph"].find(
            (node) => node["@type"] === "FAQPage",
        );
        expect(faqNode?.mainEntity).toHaveLength(1);
    });

    it("builds a BlogPosting and FAQPage for an article", () => {
        const article = buildArticleStructuredData({
            title: "Test article",
            description: "Test description",
            path: "/articles/test",
            datePublished: "2026-12-04",
            dateModified: "2026-12-04",
            section: "Explainer",
            faqEntries: [{ question: "Q?", answer: "A." }],
        }) as { "@graph": { "@type": string; mainEntity?: unknown[] }[] };

        const types = article["@graph"].map((node) => node["@type"]);
        expect(types).toEqual(
            expect.arrayContaining([
                "BlogPosting",
                "FAQPage",
                "WebPage",
                "BreadcrumbList",
            ]),
        );
    });

    it("builds a CollectionPage for the articles index", () => {
        const index = buildArticleListStructuredData({
            title: ARTICLES_TITLE,
            description: ARTICLES_DESCRIPTION,
            path: "/articles",
            dateModified: "2026-12-04",
            articles: [
                {
                    title: "Test article",
                    path: "/articles/test",
                    summary: "Summary",
                    datePublished: "2026-12-04",
                    section: "Explainer",
                },
            ],
        }) as { "@graph": { "@type": string }[] };

        expect(index["@graph"].map((node) => node["@type"])).toEqual(
            expect.arrayContaining(["CollectionPage", "ItemList", "BreadcrumbList"]),
        );
    });

    it("builds breadcrumbs back to the homepage", () => {
        const page = buildPageStructuredData({
            title: HISTORY_TITLE,
            description: HISTORY_DESCRIPTION,
            path: "/history",
        }) as { "@graph": { "@type": string; itemListElement?: { item: string }[] }[] };
        const breadcrumb = page["@graph"].find(
            (node) => node["@type"] === "BreadcrumbList",
        );
        expect(breadcrumb?.itemListElement?.map((item) => item.item)).toEqual([
            `${SITE_URL}/`,
            `${SITE_URL}/history`,
        ]);
    });
});

describe("applySeo", () => {
    it("writes a single set of metadata tags", () => {
        applySeo({
            title: HOME_TITLE,
            description: HOME_DESCRIPTION,
            path: "/",
        });

        expect(document.title).toBe(HOME_TITLE);
        expect(
            document.head.querySelectorAll('meta[name="description"]'),
        ).toHaveLength(1);
        expect(
            document.head
                .querySelector('meta[name="description"]')
                ?.getAttribute("content"),
        ).toBe(HOME_DESCRIPTION);
        expect(
            document.head.querySelectorAll('link[rel="canonical"]'),
        ).toHaveLength(1);
        expect(
            document.head
                .querySelector('link[rel="canonical"]')
                ?.getAttribute("href"),
        ).toBe(`${SITE_URL}/`);
        expect(
            document.head
                .querySelector('meta[property="og:url"]')
                ?.getAttribute("content"),
        ).toBe(`${SITE_URL}/`);
        expect(
            document.head
                .querySelector('meta[name="twitter:title"]')
                ?.getAttribute("content"),
        ).toBe(HOME_TITLE);
    });

    it("adopts existing tags when navigating between routes", () => {
        applySeo({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: "/" });
        applySeo({
            title: HISTORY_TITLE,
            description: HISTORY_DESCRIPTION,
            path: "/history",
        });

        expect(document.title).toBe(HISTORY_TITLE);
        expect(
            document.head.querySelectorAll('link[rel="canonical"]'),
        ).toHaveLength(1);
        expect(
            document.head
                .querySelector('link[rel="canonical"]')
                ?.getAttribute("href"),
        ).toBe(`${SITE_URL}/history`);
        expect(
            document.head.querySelectorAll('meta[name="description"]'),
        ).toHaveLength(1);
    });

    it("replaces the JSON-LD payload instead of stacking scripts", () => {
        applySeo({
            title: HOME_TITLE,
            description: HOME_DESCRIPTION,
            path: "/",
            structuredData: buildHomeStructuredData(),
        });
        applySeo({
            title: HISTORY_TITLE,
            description: HISTORY_DESCRIPTION,
            path: "/history",
            structuredData: buildPageStructuredData({
                title: HISTORY_TITLE,
                description: HISTORY_DESCRIPTION,
                path: "/history",
            }),
        });

        const scripts = document.head.querySelectorAll(
            'script[type="application/ld+json"]',
        );
        expect(scripts).toHaveLength(1);
        expect(scripts[0].textContent).toContain("BreadcrumbList");
        expect(scripts[0].textContent).not.toContain("WebApplication");
    });

    it("marks unknown bank pages noindex", () => {
        applySeo({
            title: "Bank Not Found — SG HYSA Calculator",
            description: HOME_DESCRIPTION,
            path: "/bank/nope/account",
            noindex: true,
        });
        expect(
            document.head.querySelector('meta[name="robots"]')?.getAttribute("content"),
        ).toBe("noindex, follow");
    });
});
