import type { Article, ArticleBlock } from "./articles";
import { COMPARISONS } from "./comparisons";

/**
 * The head-to-head comparisons rendered as articles.
 *
 * `comparisons.ts` keeps the authored pair-specific content; this adapter maps
 * it onto the article model so `/articles/<slug>` owns the route, SEO, FAQ
 * schema and listing. The live rate table is a `comparisonRates` block backed
 * by `article.comparison`, so rates still come from the registry.
 */
export const COMPARISON_ARTICLES: Article[] = COMPARISONS.map((comparison) => {
    const blocks: ArticleBlock[] = [...comparison.blocks];
    const last = blocks[blocks.length - 1];
    const insertAt = last?.kind === "cta" ? blocks.length - 1 : blocks.length;
    blocks.splice(insertAt, 0, {
        kind: "accountLinks",
        slugs: comparison.accountSlugs,
    });

    return {
        slug: comparison.slug,
        title: comparison.title,
        seoTitle: comparison.seoTitle,
        description: comparison.description,
        category: "comparison",
        publishedAt: comparison.publishedAt,
        updatedAt: comparison.updatedAt,
        readingMinutes: comparison.readingMinutes,
        summary: comparison.summary,
        keywords: comparison.keywords,
        comparison: {
            accountSlugs: comparison.accountSlugs,
            profiles: comparison.profiles,
            verdict: comparison.verdict,
        },
        blocks: [
            {
                kind: "callout",
                title: "Verdict",
                text: comparison.verdict,
                tone: "info",
            },
            { kind: "comparisonRates" },
            ...blocks,
        ],
        faq: comparison.faq,
    };
});
