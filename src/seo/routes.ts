/**
 * Route metadata builders.
 *
 * Each canonical route has exactly one builder here. Pages call it with their
 * own data, and {@link prerenderRoutes} (in `./route-manifest`) calls the same
 * builder with the registry data at build time — so the HTML served to a
 * crawler and the tags React applies after hydration cannot drift apart.
 *
 * This module deliberately imports no content: `ARTICLES`, `FULL_FAQ` and the
 * bank registry stay in the page chunks that render them instead of being
 * pulled into a shared chunk by every route.
 */

import type { Account } from "@/banks/core/account";
import type { Article } from "@/data/articles";
import type { Comparison } from "@/data/comparisons";
import { ARTICLE_CATEGORY_LABELS, articlePath } from "@/data/articleMeta";
import type { FaqEntry } from "@/data/faq";
import {
    ARTICLES_DESCRIPTION,
    ARTICLES_TITLE,
    bankDescription,
    bankInfoDescription,
    bankInfoTitle,
    bankTitle,
    buildAccountStructuredData,
    buildArticleListStructuredData,
    buildArticleStructuredData,
    buildFaqStructuredData,
    buildGuideStructuredData,
    buildHomeStructuredData,
    buildPageStructuredData,
    CHANGELOG_DESCRIPTION,
    CHANGELOG_PATH,
    CHANGELOG_TITLE,
    COMPARE_DESCRIPTION,
    COMPARE_PATH,
    COMPARE_TITLE,
    FAQ_DESCRIPTION,
    FAQ_TITLE,
    GUIDE_DESCRIPTION,
    GUIDE_PATH,
    GUIDE_PUBLISHED,
    GUIDE_TITLE,
    HISTORY_DESCRIPTION,
    HISTORY_TITLE,
    HOME_DESCRIPTION,
    HOME_TITLE,
    latestHistoryDate,
    LEGAL_DESCRIPTION,
    LEGAL_LAST_UPDATED,
    LEGAL_PATH,
    LEGAL_TITLE,
    LOOKUP_DESCRIPTION,
    LOOKUP_TITLE,
    OPTIMIZE_DESCRIPTION,
    OPTIMIZE_TITLE,
    TIERS_DESCRIPTION,
    TIERS_TITLE,
    WALKTHROUGH_DESCRIPTION,
    WALKTHROUGH_TITLE,
    type FaqSchemaEntry,
    type SchemaAccount,
} from "./site";
import type { SeoConfig } from "./useSeo";

export function homeSeo(accounts: readonly SchemaAccount[]): SeoConfig {
    return {
        title: HOME_TITLE,
        description: HOME_DESCRIPTION,
        path: "/",
        structuredData: buildHomeStructuredData([...accounts]),
    };
}

export function historySeo(dateModified?: string): SeoConfig {
    return {
        title: HISTORY_TITLE,
        description: HISTORY_DESCRIPTION,
        path: "/history",
        structuredData: buildPageStructuredData({
            title: HISTORY_TITLE,
            description: HISTORY_DESCRIPTION,
            path: "/history",
            dateModified,
        }),
    };
}

export function faqSeo(
    entries: readonly FaqEntry[],
    lastVerified: string,
): SeoConfig {
    return {
        title: FAQ_TITLE,
        description: FAQ_DESCRIPTION,
        path: "/faq",
        structuredData: buildFaqStructuredData([...entries], lastVerified),
    };
}

/**
 * Freshness date shown on the guide and used as its `dateModified`. The guide
 * is newer than most rate changes, so this must not precede `datePublished`.
 */
export function guideDateModified(latestRate: string): string {
    return latestRate > GUIDE_PUBLISHED ? latestRate : GUIDE_PUBLISHED;
}

export function guideSeo(
    faqEntries: readonly FaqSchemaEntry[],
    accounts: readonly SchemaAccount[],
    dateModified: string,
): SeoConfig {
    return {
        title: GUIDE_TITLE,
        description: GUIDE_DESCRIPTION,
        path: GUIDE_PATH,
        ogType: "article",
        structuredData: buildGuideStructuredData({
            title: GUIDE_TITLE,
            description: GUIDE_DESCRIPTION,
            path: GUIDE_PATH,
            datePublished: GUIDE_PUBLISHED,
            dateModified,
            faqEntries,
            accounts: [...accounts],
        }),
    };
}

/** Articles newest-first, matching the order `/articles` renders. */
function newestFirst(articles: readonly Article[]): Article[] {
    return [...articles].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function articlesSeo(
    articles: readonly Article[],
    latestFeature: string = "",
): SeoConfig {
    const sorted = newestFirst(articles);
    const articleDate = sorted[0]?.updatedAt ?? "2026-01-01";
    return {
        title: ARTICLES_TITLE,
        description: ARTICLES_DESCRIPTION,
        path: "/articles",
        structuredData: buildArticleListStructuredData({
            title: ARTICLES_TITLE,
            description: ARTICLES_DESCRIPTION,
            path: "/articles",
            dateModified:
                latestFeature > articleDate ? latestFeature : articleDate,
            articles: sorted.map((article) => ({
                title: article.title,
                path: articlePath(article.slug),
                summary: article.summary,
                datePublished: article.publishedAt,
                section: ARTICLE_CATEGORY_LABELS[article.category],
            })),
        }),
    };
}

export function changelogSeo(dateModified: string): SeoConfig {
    return {
        title: CHANGELOG_TITLE,
        description: CHANGELOG_DESCRIPTION,
        path: CHANGELOG_PATH,
        structuredData: buildPageStructuredData({
            title: CHANGELOG_TITLE,
            description: CHANGELOG_DESCRIPTION,
            path: CHANGELOG_PATH,
            dateModified,
            pageType: "CollectionPage",
        }),
    };
}

export function articleSeo(article: Article): SeoConfig {
    const path = articlePath(article.slug);
    return {
        title: article.seoTitle,
        description: article.description,
        path,
        ogType: "article",
        structuredData: buildArticleStructuredData({
            title: article.title,
            description: article.description,
            path,
            datePublished: article.publishedAt,
            dateModified: article.updatedAt,
            section: ARTICLE_CATEGORY_LABELS[article.category],
            keywords: article.keywords,
            faqEntries: article.faq,
        }),
    };
}

/** Hub for the head-to-head comparison pages at `/compare`. */
export function compareIndexSeo(comparisons: readonly Comparison[]): SeoConfig {
    const dateModified = comparisons.reduce(
        (latest, comparison) =>
            comparison.updatedAt > latest ? comparison.updatedAt : latest,
        "",
    );
    return {
        title: COMPARE_TITLE,
        description: COMPARE_DESCRIPTION,
        path: COMPARE_PATH,
        structuredData: buildPageStructuredData({
            title: COMPARE_TITLE,
            description: COMPARE_DESCRIPTION,
            path: COMPARE_PATH,
            dateModified: dateModified || undefined,
            pageType: "CollectionPage",
        }),
    };
}

/** One head-to-head comparison at `/compare/<slug>`. */
export function comparisonSeo(comparison: Comparison): SeoConfig {
    const path = `${COMPARE_PATH}/${comparison.slug}`;
    return {
        title: comparison.seoTitle,
        description: comparison.description,
        path,
        ogType: "article",
        structuredData: buildArticleStructuredData({
            title: comparison.title,
            description: comparison.description,
            path,
            datePublished: comparison.publishedAt,
            dateModified: comparison.updatedAt,
            section: "Comparisons",
            keywords: comparison.keywords,
            faqEntries: comparison.faq,
        }),
    };
}

/** Canonical legal and data notice at `/legal`. */
export function legalSeo(): SeoConfig {
    return {
        title: LEGAL_TITLE,
        description: LEGAL_DESCRIPTION,
        path: LEGAL_PATH,
        structuredData: buildPageStructuredData({
            title: "Legal & Data Notice",
            description: LEGAL_DESCRIPTION,
            path: LEGAL_PATH,
            dateModified: LEGAL_LAST_UPDATED,
        }),
    };
}

export function lookupSeo(): SeoConfig {
    return {
        title: LOOKUP_TITLE,
        description: LOOKUP_DESCRIPTION,
        path: "/lookup",
        structuredData: buildPageStructuredData({
            title: LOOKUP_TITLE,
            description: LOOKUP_DESCRIPTION,
            path: "/lookup",
        }),
    };
}

export function tiersSeo(): SeoConfig {
    return {
        title: TIERS_TITLE,
        description: TIERS_DESCRIPTION,
        path: "/tiers",
        structuredData: buildPageStructuredData({
            title: "Bank Licence Tiers",
            description: TIERS_DESCRIPTION,
            path: "/tiers",
        }),
    };
}

export function optimizeSeo(dateModified?: string): SeoConfig {
    return {
        title: OPTIMIZE_TITLE,
        description: OPTIMIZE_DESCRIPTION,
        path: "/optimize",
        structuredData: buildPageStructuredData({
            title: OPTIMIZE_TITLE,
            description: OPTIMIZE_DESCRIPTION,
            path: "/optimize",
            dateModified,
        }),
    };
}

export function walkthroughSeo(): SeoConfig {
    return {
        title: WALKTHROUGH_TITLE,
        description: WALKTHROUGH_DESCRIPTION,
        path: "/walkthrough",
        structuredData: buildPageStructuredData({
            title: WALKTHROUGH_TITLE,
            description: WALKTHROUGH_DESCRIPTION,
            path: "/walkthrough",
            pageType: "CollectionPage",
        }),
    };
}

/** Bank overview, e.g. `/bank/ocbc`. */
export function bankSeo(name: string, path: string): SeoConfig {
    const title = bankInfoTitle(name);
    const description = bankInfoDescription(name);
    return {
        title,
        description,
        path,
        structuredData: buildPageStructuredData({ title, description, path }),
    };
}

/** Account detail, e.g. `/bank/ocbc/360-account`. */
export function accountSeo(account: Account, path: string): SeoConfig {
    const description = bankDescription(account.name);
    return {
        title: bankTitle(account.name),
        description,
        path,
        structuredData: buildAccountStructuredData({
            name: account.name,
            path,
            description,
            dateModified: latestHistoryDate(account.history),
        }),
    };
}
