/**
 * Lightweight article helpers (route + category label).
 *
 * Kept separate from `articles.ts` so metadata modules can build article URLs
 * and labels without pulling the article bodies into their chunk.
 */

import type { ArticleCategory } from "./articles";

export const ARTICLE_CATEGORY_LABELS: Record<ArticleCategory, string> = {
    explainer: "Explainer",
    "rate-watch": "Rate watch",
    data: "Data",
    comparison: "Comparison",
};

export function articlePath(slug: string): string {
    return `/articles/${slug}`;
}
