import { bankRegistry } from "@/banks";
import { ARTICLES } from "@/data/articles";
import { articlePath } from "@/data/articleMeta";
import { FULL_FAQ } from "@/data/faq";
import { questionId } from "@/Components/FaqToc";

export type LookupCategory = "account" | "bank" | "article" | "faq" | "page";

export interface LookupResult {
    id: string;
    category: LookupCategory;
    title: string;
    subtitle: string;
    path: string;
    score: number;
}

const PAGES: Omit<LookupResult, "score" | "category">[] = [
    {
        id: "page-calculator",
        title: "Current rates calculator",
        subtitle: "Compare every tracked account by EIR and yearly interest.",
        path: "/",
    },
    {
        id: "page-history",
        title: "Rate history",
        subtitle: "Dated rate changes for every account, with charts.",
        path: "/history",
    },
    {
        id: "page-compare",
        title: "Compare two savings accounts",
        subtitle:
            "Pick two accounts, see both rate histories and get a score with a recommendation.",
        path: "/compare",
    },
    {
        id: "page-guide",
        title: "High yield savings account Singapore guide",
        subtitle: "How HYSAs work, how EIR is calculated and which account fits.",
        path: "/high-yield-savings-account-singapore",
    },
    {
        id: "page-articles",
        title: "Articles and rate updates",
        subtitle: "Explainers, comparisons and dated rate-watch posts.",
        path: "/articles",
    },
    {
        id: "page-faq",
        title: "Frequently asked questions",
        subtitle: "Answers on EIR, bonus criteria, SDIC, fees and switching.",
        path: "/faq",
    },
    {
        id: "page-tiers",
        title: "MAS bank licence tiers",
        subtitle: "What each licence tier and 'Not a bank' badge means.",
        path: "/tiers",
    },
    {
        id: "page-optimize",
        title: "Optimize my rate",
        subtitle: "Find one-step changes that unlock a higher rate.",
        path: "/optimize",
    },
    {
        id: "page-walkthrough",
        title: "Walkthroughs",
        subtitle: "Narrated tours of the calculator, history and optimize flows.",
        path: "/walkthrough",
    },
];

function clean(text: string): string {
    return text
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\*\*/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function scoreText(
    query: string,
    title: string,
    subtitle: string,
): number {
    const tokens = query
        .toLowerCase()
        .split(/\s+/)
        .filter((token) => token.length > 0);
    if (tokens.length === 0) return 0;

    const titleLower = title.toLowerCase();
    const queryLower = query.toLowerCase();
    const haystack = `${titleLower} ${subtitle.toLowerCase()}`;
    if (!tokens.every((token) => haystack.includes(token))) return 0;

    if (titleLower === queryLower) return 120;
    if (titleLower.startsWith(queryLower)) return 90;
    if (titleLower.includes(queryLower)) return 70;
    if (tokens.every((token) => titleLower.includes(token))) return 50;
    return 25;
}

/**
 * Client-side lookup across banks, accounts, articles, FAQ answers and pages.
 *
 * The index is built on each call from the same registries that power the
 * calculator, so a new account/article/FAQ appears in search automatically.
 */
export function lookup(query: string): LookupResult[] {
    const trimmed = query.trim();
    if (trimmed.length === 0) return [];

    const results: LookupResult[] = [];

    for (const institution of bankRegistry.institutions) {
        const score = scoreText(
            trimmed,
            institution.name,
            `${institution.description} bank savings account`,
        );
        if (score > 0) {
            results.push({
                id: `bank-${institution.id}`,
                category: "bank",
                title: institution.name,
                subtitle: "Bank overview · every tracked account",
                path: bankRegistry.getInstitutionPath(institution),
                score,
            });
        }

        for (const account of institution.accounts) {
            const conditions =
                account.factors.length > 0
                    ? `Conditions: ${account.factors.join(", ")}`
                    : "No conditions";
            const score = scoreText(
                trimmed,
                account.name,
                `${institution.name} ${conditions} ${clean(account.description)}`,
            );
            if (score > 0) {
                results.push({
                    id: `account-${account.slug}`,
                    category: "account",
                    title: account.name,
                    subtitle: `${institution.name} · ${conditions}`,
                    path:
                        bankRegistry.getAccountPath(account.slug) ??
                        bankRegistry.getInstitutionPath(institution),
                    score,
                });
            }
        }
    }

    for (const article of ARTICLES) {
        const score = scoreText(
            trimmed,
            article.title,
            `${article.summary} ${article.keywords.join(" ")}`,
        );
        if (score > 0) {
            results.push({
                id: `article-${article.slug}`,
                category: "article",
                title: article.title,
                subtitle: article.summary,
                path: articlePath(article.slug),
                score,
            });
        }
    }

    for (const entry of FULL_FAQ) {
        const score = scoreText(
            trimmed,
            entry.question,
            `${entry.answer} ${entry.sources.map((source) => source.label).join(" ")}`,
        );
        if (score > 0) {
            results.push({
                id: `faq-${questionId(entry.question)}`,
                category: "faq",
                title: entry.question,
                subtitle: entry.answer,
                path: `/faq#${questionId(entry.question)}`,
                score,
            });
        }
    }

    for (const page of PAGES) {
        const score = scoreText(trimmed, page.title, page.subtitle);
        if (score > 0) {
            results.push({
                ...page,
                category: "page",
                score,
            });
        }
    }

    const perCategory: Record<LookupCategory, number> = {
        account: 10,
        bank: 5,
        article: 6,
        faq: 6,
        page: 5,
    };

    const limited = (Object.keys(perCategory) as LookupCategory[]).flatMap(
        (category) =>
            results
                .filter((result) => result.category === category)
                .sort(
                    (a, b) =>
                        b.score - a.score || a.title.localeCompare(b.title),
                )
                .slice(0, perCategory[category]),
    );

    return limited
        .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
        .slice(0, 30);
}

export const POPULAR_LOOKUPS = [
    "OCBC 360",
    "fixed deposit",
    "no salary credit",
    "SDIC",
    "EIR",
    "UOB One",
];
