/**
 * Site-wide SEO / AEO constants and structured-data builders.
 *
 * Everything here is derived from the same bank registry (`src/banks/index.ts`)
 * the UI renders, so the JSON-LD account list can never drift from the page.
 *
 * AEO (answer engine optimisation) relies on this module for:
 *   - a stable canonical URL per route,
 *   - machine-readable facts (WebSite / WebApplication / ItemList / FAQPage),
 *   - an explicit "last updated" date derived from the rate history.
 */

import { todayISO } from "@/logic/dates";
import type { FaqEntry } from "@/data/faq";
import type { RateSnapshot } from "@/banks/core/rate_snapshot";

export const SITE_URL = "https://hysa.jh123x.com";
/** Evaluated at module load so year-sensitive titles roll over automatically. */
export const CURRENT_YEAR = new Date().getFullYear();
export const SITE_NAME = "SG HYSA Calculator";
export const SITE_LONG_NAME = "SG High Yield Savings Account Calculator";
export const AUTHOR_NAME = "Jh123x";
export const AUTHOR_URL = "https://jh123x.com/";
export const OG_IMAGE_URL = `${SITE_URL}/hysa_logo.webp`;
export const OG_IMAGE_WIDTH = 512;
export const OG_IMAGE_HEIGHT = 512;
export const OG_IMAGE_ALT = "SG HYSA Calculator logo";

export const SITE_DESCRIPTION =
    "Compare Singapore high-yield savings account rates and calculate your effective interest rate (EIR) and yearly interest across every major bank.";

export const HOME_TITLE =
    `Best High Yield Savings Account Singapore ${CURRENT_YEAR} — HYSA Calculator`;
export const HOME_DESCRIPTION =
    `Compare high-yield savings account rates in Singapore for ${CURRENT_YEAR}: ` +
    "see the EIR you actually earn after bonus conditions, balance caps and salary requirements.";

/** Informational landing page that targets the head term directly. */
export const GUIDE_PATH = "/high-yield-savings-account-singapore";
export const GUIDE_PUBLISHED = "2026-12-04";
export const GUIDE_TITLE =
    `High Yield Savings Account Singapore ${CURRENT_YEAR} — Compare EIR`;
export const GUIDE_DESCRIPTION =
    "Compare Singapore high-yield savings accounts on the EIR you actually earn at S$50,000, plus the salary, spend and balance conditions behind each rate.";

export const ARTICLES_TITLE =
    "Savings Articles & Rate Updates — SG HYSA Calculator";
export const ARTICLES_DESCRIPTION =
    "Guides, comparisons and dated rate updates for Singapore high-yield savings accounts, from the team behind the live HYSA calculator.";

/** Dated log of every calculator feature, keyed to its merge into main. */
export const CHANGELOG_PATH = "/changelog";
export const CHANGELOG_TITLE = "Calculator Changelog — SG HYSA Calculator";
export const CHANGELOG_DESCRIPTION =
    "Every feature shipped to the SG HYSA Calculator, newest first and dated by the day it merged into main, with a link to each pull request.";

export const LOOKUP_TITLE =
    "Look Up Singapore Savings Account Rates & Answers — SG HYSA";
export const LOOKUP_DESCRIPTION =
    "Search Singapore savings accounts, banks, rate history, articles and FAQ answers in one place. Find the account, condition or explanation you need.";

export const HISTORY_TITLE =
    "Singapore High Yield Savings Account Rate History";
export const HISTORY_DESCRIPTION =
    "See dated rate changes for Singapore high-yield savings accounts. Track EIR history for UOB One, OCBC 360, DBS Multiplier, Maribank, Trust Bank and GXS.";

export const FAQ_TITLE =
    "High Yield Savings Account Singapore FAQ — HYSA Calculator";
export const FAQ_DESCRIPTION =
    "How Singapore high-yield savings accounts work: EIR vs advertised rate, bonus interest criteria, balance caps, minimum balances, fees and rate updates.";

export const OPTIMIZE_TITLE =
    "Optimize Your HYSA Rate — Singapore Savings Calculator";
export const OPTIMIZE_DESCRIPTION =
    "Find the best savings account for your profile and the one-step changes that unlock a higher rate, including the yearly interest each change adds.";

export const WALKTHROUGH_TITLE =
    "HYSA Calculator Walkthrough — Compare Singapore Rates";
export const WALKTHROUGH_DESCRIPTION =
    "Watch narrated walkthroughs of the Singapore HYSA calculator: compare EIR, track rate history and find one-step improvements to your savings rate.";

export const TIERS_TITLE =
    "MAS Bank Licence Tiers — What the Badges Mean";
export const TIERS_DESCRIPTION =
    "What MAS bank licence tiers mean, which tracked Singapore banks are in each tier, and what 'Not a bank' means for SDIC deposit protection and segregated investment funds. SGS Primary Dealer is explained separately.";

export const COMPARE_PATH = "/compare";
export const COMPARE_TITLE =
    "Head-to-Head Savings Account Comparisons — SG HYSA";
export const COMPARE_DESCRIPTION =
    "Side-by-side comparisons of the Singapore savings accounts savers argue about, with live EIR tables, balance caps, salary and spend conditions, and a clear verdict.";

/** Single canonical legal and data notice. */
export const LEGAL_PATH = "/legal";
export const LEGAL_TITLE = "Legal & Data Notice — SG HYSA Calculator";
export const LEGAL_DESCRIPTION =
    "What the SG HYSA Calculator is, how your profile data and analytics are handled, why bank links may change, how rates are checked and how to report a problem.";
/**
 * Date the notice was last reviewed. The page renders this as
 * "Last updated: <month year>" and the schema uses the full ISO date.
 */
export const LEGAL_LAST_UPDATED = "2026-12-10";

export const BANK_NOT_FOUND_TITLE = "Bank Not Found — SG HYSA Calculator";
export const NOT_FOUND_TITLE = "Page Not Found — SG HYSA Calculator";
export const NOT_FOUND_DESCRIPTION =
    "The page you requested does not exist. Use the links to compare Singapore savings accounts, browse dated rate history, optimize your rate or read the FAQ.";

export interface Breadcrumb {
    name: string;
    path: string;
}

const WEB_APP_ID = `${SITE_URL}/#webapp`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const AUTHOR_ID = `${SITE_URL}/#author`;
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** Absolute, canonical URL for an in-site path. */
export function absoluteUrl(path: string): string {
    if (/^https?:\/\//i.test(path)) return path;
    const normalized = path.startsWith("/") ? path : `/${path}`;
    return `${SITE_URL}${normalized === "/" ? "/" : normalized.replace(/\/+$/, "")}`;
}

/** Title used for an account detail page. */
export function bankTitle(name: string): string {
    return `${name} Interest Rate & Calculator`;
}

/** Description used for an account detail page. */
export function bankDescription(name: string): string {
    return `${name} interest rate and calculator: the current EIR for your balance, every dated rate change, and the salary, spend and balance conditions behind it.`;
}

/** Title used for a bank overview page. */
export function bankInfoTitle(name: string): string {
    return `${name} Savings Accounts — HYSA Calculator`;
}

/** Description used for a bank overview page. */
export function bankInfoDescription(name: string): string {
    return `${name} savings accounts tracked by the calculator: current interest rates, eligibility criteria and rate history for every account we compare.`;
}

/** Newest effective date for one account's history, capped at today. */
export function latestHistoryDate(
    history: readonly RateSnapshot[],
    today: string = todayISO(),
): string | undefined {
    let latest: string | undefined;
    for (const snapshot of history) {
        if (snapshot.effectiveDate <= today && (!latest || snapshot.effectiveDate > latest)) {
            latest = snapshot.effectiveDate;
        }
    }
    return latest;
}

/** Wrap schema nodes in a single `@graph` document. */
export function graph(nodes: object[]): object {
    return { "@context": "https://schema.org", "@graph": nodes };
}

const personNode = () => ({
    "@type": "Person",
    "@id": AUTHOR_ID,
    name: AUTHOR_NAME,
    url: AUTHOR_URL,
    sameAs: [AUTHOR_URL],
});

/**
 * Publisher entity for Article rich results. Google expects an Organization
 * (with a logo) rather than a Person as the publisher of editorial content.
 */
const organizationNode = () => ({
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_LONG_NAME,
    alternateName: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: {
        "@type": "ImageObject",
        url: OG_IMAGE_URL,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
    },
});

const websiteNode = () => ({
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_LONG_NAME,
    alternateName: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: "en-SG",
    publisher: { "@id": ORGANIZATION_ID },
});

const webApplicationNode = () => ({
    "@type": "WebApplication",
    "@id": WEB_APP_ID,
    name: SITE_LONG_NAME,
    url: `${SITE_URL}/`,
    description: HOME_DESCRIPTION,
    applicationCategory: "FinanceApplication",
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "SGD",
    },
    author: { "@id": AUTHOR_ID },
    publisher: { "@id": ORGANIZATION_ID },
    featureList: [
        "Compare effective interest rate (EIR) and yearly interest across Singapore savings accounts",
        "Rank accounts by EIR or yearly interest for your own balance and profile",
        "Track dated rate changes for every supported account",
        "Find one-step changes that unlock a higher savings rate",
    ],
});

const breadcrumbNode = (crumbs: Breadcrumb[]): object => ({
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(crumbs[crumbs.length - 1]?.path ?? "/")}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path),
    })),
});

/** One account as it should appear in the `ItemList` schema. */
export interface SchemaAccount {
    name: string;
    path: string;
    factors?: readonly string[];
}

/** `ListItem` entries for the accounts the calculator compares. */
export function buildAccountItemList(
    accounts: SchemaAccount[],
    today: string = todayISO(),
    id: string = `${SITE_URL}/#accounts`,
): object {
    const items = accounts.map((account, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: account.name,
        url: absoluteUrl(account.path),
        ...(account.factors?.length
            ? { description: `Interest rate depends on: ${account.factors.join(", ")}.` }
            : {}),
    }));

    return {
        "@type": "ItemList",
        "@id": id,
        name: "Singapore high-yield savings accounts compared",
        description:
            "Every savings account the calculator compares, with a link to its rate history.",
        numberOfItems: items.length,
        dateModified: today,
        itemListElement: items,
    };
}

/**
 * Homepage structured data: site identity, the calculator itself, the page,
 * and an `ItemList` of every account (the most quotable AEO fact on the page).
 */
export function buildHomeStructuredData(
    accounts: SchemaAccount[],
    today: string = todayISO(),
): object {
    return graph([
        websiteNode(),
        organizationNode(),
        personNode(),
        webApplicationNode(),
        {
            "@type": "WebPage",
            "@id": `${SITE_URL}/#webpage`,
            url: `${SITE_URL}/`,
            name: HOME_TITLE,
            description: HOME_DESCRIPTION,
            isPartOf: { "@id": WEBSITE_ID },
            about: { "@id": WEB_APP_ID },
            inLanguage: "en-SG",
            dateModified: today,
        },
        buildAccountItemList(accounts, today),
    ]);
}

/**
 * Structured data for a simple content page (history, optimize, walkthrough).
 * Always includes a breadcrumb trail starting at the homepage.
 */
export function buildPageStructuredData({
    title,
    description,
    path,
    dateModified,
    pageType = "WebPage",
}: {
    title: string;
    description: string;
    path: string;
    dateModified?: string;
    pageType?: string;
}): object {
    const url = absoluteUrl(path);
    return graph([
        {
            "@type": pageType,
            "@id": `${url}#webpage`,
            url,
            name: title,
            description,
            isPartOf: { "@id": WEBSITE_ID },
            inLanguage: "en-SG",
            ...(dateModified ? { dateModified } : {}),
        },
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name: title, path },
        ]),
    ]);
}

/** FAQPage schema — only used where every answer is visible on the page. */
export function buildFaqStructuredData(
    entries: FaqEntry[],
    dateModified: string = todayISO(),
): object {
    const url = absoluteUrl("/faq");
    return graph([
        {
            "@type": "FAQPage",
            "@id": `${url}#faq`,
            url,
            name: FAQ_TITLE,
            description: FAQ_DESCRIPTION,
            inLanguage: "en-SG",
            dateModified,
            mainEntity: entries.map((entry) => ({
                "@type": "Question",
                name: entry.question,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: entry.answer,
                },
            })),
        },
        {
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: FAQ_TITLE,
            description: FAQ_DESCRIPTION,
            isPartOf: { "@id": WEBSITE_ID },
            inLanguage: "en-SG",
            dateModified,
            mainEntity: { "@id": `${url}#faq` },
        },
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "FAQ", path: "/faq" },
        ]),
    ]);
}

/** Minimal Q&A shape shared by the guide and the FAQ page. */
export interface FaqSchemaEntry {
    question: string;
    answer: string;
}

function faqNode(
    entries: readonly FaqSchemaEntry[],
    url: string,
    title: string,
    description: string,
    dateModified: string,
): object {
    return {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        url,
        name: title,
        description,
        inLanguage: "en-SG",
        dateModified,
        mainEntity: entries.map((entry) => ({
            "@type": "Question",
            name: entry.question,
            acceptedAnswer: {
                "@type": "Answer",
                text: entry.answer,
            },
        })),
    };
}

/**
 * Structured data for the keyword-targeted guide: an Article (editorial
 * content), a visible FAQPage, the WebPage wrapper, breadcrumbs and the
 * account ItemList. Every Q&A in the FAQPage is rendered on the page.
 */
export function buildGuideStructuredData({
    title,
    description,
    path,
    datePublished,
    dateModified,
    faqEntries,
    accounts,
}: {
    title: string;
    description: string;
    path: string;
    datePublished: string;
    dateModified: string;
    faqEntries: readonly FaqSchemaEntry[];
    accounts: readonly SchemaAccount[];
}): object {
    const url = absoluteUrl(path);
    const articleId = `${url}#article`;

    return graph([
        organizationNode(),
        personNode(),
        {
            "@type": "Article",
            "@id": articleId,
            headline: title,
            description,
            url,
            mainEntityOfPage: { "@id": `${url}#webpage` },
            datePublished,
            dateModified,
            inLanguage: "en-SG",
            author: { "@id": AUTHOR_ID },
            publisher: { "@id": ORGANIZATION_ID },
            about: {
                "@type": "Thing",
                name: "High-yield savings accounts in Singapore",
            },
            keywords: [
                "high yield savings account singapore",
                "best savings account singapore",
                "effective interest rate",
                "HYSA Singapore",
            ],
        },
        faqNode(faqEntries, url, title, description, dateModified),
        {
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: title,
            description,
            isPartOf: { "@id": WEBSITE_ID },
            inLanguage: "en-SG",
            dateModified,
            mainEntity: [{ "@id": articleId }, { "@id": `${url}#faq` }],
        },
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "High Yield Savings Account Singapore", path },
        ]),
        buildAccountItemList([...accounts], dateModified, `${url}#accounts`),
    ]);
}

/** Schema input for one article detail page. */
export interface ArticleSchemaInput {
    title: string;
    description: string;
    path: string;
    datePublished: string;
    dateModified: string;
    section: string;
    keywords?: readonly string[];
    faqEntries?: readonly FaqSchemaEntry[];
}

/**
 * BlogPosting + WebPage + breadcrumb for an article, with an optional visible
 * FAQPage. Used by `/articles/:slug`.
 */
export function buildArticleStructuredData({
    title,
    description,
    path,
    datePublished,
    dateModified,
    section,
    keywords,
    faqEntries,
}: ArticleSchemaInput): object {
    const url = absoluteUrl(path);
    const articleId = `${url}#article`;

    return graph([
        organizationNode(),
        personNode(),
        {
            "@type": "BlogPosting",
            "@id": articleId,
            headline: title,
            description,
            url,
            mainEntityOfPage: { "@id": `${url}#webpage` },
            datePublished,
            dateModified,
            inLanguage: "en-SG",
            author: { "@id": AUTHOR_ID },
            publisher: { "@id": ORGANIZATION_ID },
            articleSection: section,
            ...(keywords?.length ? { keywords: [...keywords] } : {}),
        },
        ...(faqEntries?.length
            ? [faqNode(faqEntries, url, title, description, dateModified)]
            : []),
        {
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: title,
            description,
            isPartOf: { "@id": WEBSITE_ID },
            inLanguage: "en-SG",
            dateModified,
            mainEntity: [
                { "@id": articleId },
                ...(faqEntries?.length ? [{ "@id": `${url}#faq` }] : []),
            ],
        },
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Articles", path: "/articles" },
            { name: title, path },
        ]),
    ]);
}

export interface ArticleListItem {
    title: string;
    path: string;
    summary: string;
    datePublished: string;
    section: string;
}

/** CollectionPage + ItemList + breadcrumb for `/articles`. */
export function buildArticleListStructuredData({
    title,
    description,
    path,
    articles,
    dateModified,
}: {
    title: string;
    description: string;
    path: string;
    articles: readonly ArticleListItem[];
    dateModified: string;
}): object {
    const url = absoluteUrl(path);
    return graph([
        organizationNode(),
        personNode(),
        {
            "@type": "CollectionPage",
            "@id": `${url}#webpage`,
            url,
            name: title,
            description,
            isPartOf: { "@id": WEBSITE_ID },
            inLanguage: "en-SG",
            dateModified,
            mainEntity: { "@id": `${url}#articles` },
        },
        {
            "@type": "ItemList",
            "@id": `${url}#articles`,
            name: "Savings articles and rate updates",
            numberOfItems: articles.length,
            itemListElement: articles.map((article, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: article.title,
                url: absoluteUrl(article.path),
                description: article.summary,
                ...(article.datePublished
                    ? { datePublished: article.datePublished }
                    : {}),
            })),
        },
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Articles", path },
        ]),
    ]);
}

/** FinancialProduct + WebPage + breadcrumb for an account detail page. */
export function buildAccountStructuredData({
    name,
    path,
    description,
    dateModified,
}: {
    name: string;
    path: string;
    description: string;
    dateModified?: string;
}): object {
    const url = absoluteUrl(path);
    const title = bankTitle(name);
    return graph([
        {
            "@type": "FinancialProduct",
            "@id": `${url}#product`,
            name: `${name} Savings Account`,
            description,
            url,
            category: "Savings Account",
        },
        {
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: title,
            description,
            isPartOf: { "@id": WEBSITE_ID },
            inLanguage: "en-SG",
            ...(dateModified ? { dateModified } : {}),
            mainEntity: { "@id": `${url}#product` },
        },
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name, path },
        ]),
    ]);
}
