/**
 * Build-time route manifest.
 *
 * Walks the bank registry, articles and page content, then produces the SEO
 * config for every canonical route. Imported only by
 * `scripts/prerender-seo.mjs`, so the article/FAQ/registry data stays out of
 * the client-side shared chunk.
 */

import { bankRegistry } from "@/banks";
import { ARTICLES } from "@/data/articles";
import { latestChangelogDate } from "@/data/changelog";
import { FAQ_LAST_VERIFIED, FULL_FAQ } from "@/data/faq";
import { GUIDE_FAQ } from "@/data/guide";
import { latestRateDate, schemaAccounts } from "./accounts";
import { accountSeo, articleSeo, bankSeo } from "./routes";
import { staticSeoConfigs } from "./staticSeo";
import type { SeoConfig } from "./useSeo";

/**
 * Every canonical, indexable route in the site. Unknown/legacy URLs are
 * deliberately excluded because they render the in-app 404 view with
 * `noindex`.
 *
 * Static pages come from `src/seo/staticRoutes.ts` so the sitemap, the docs
 * check and the prerenderer cannot drift from each other.
 */
export function prerenderRoutes(): SeoConfig[] {
    const accounts = schemaAccounts();
    const latestRate = latestRateDate();
    const latestFeature = latestChangelogDate();

    const routes: SeoConfig[] = [
        ...staticSeoConfigs({
            accounts,
            latestRate,
            latestFeature,
            articles: ARTICLES,
            faqEntries: FULL_FAQ,
            faqLastVerified: FAQ_LAST_VERIFIED,
            guideFaq: GUIDE_FAQ,
        }),
        ...ARTICLES.map(articleSeo),
    ];

    for (const institution of bankRegistry.institutions) {
        routes.push(
            bankSeo(
                institution.name,
                bankRegistry.getInstitutionPath(institution),
            ),
        );

        for (const account of institution.accounts) {
            const path = bankRegistry.getAccountPath(account.slug);
            if (!path) continue;
            routes.push(accountSeo(account, path));
        }
    }

    const seen = new Set<string>();
    for (const route of routes) {
        if (seen.has(route.path)) {
            throw new Error(`Duplicate prerender route: ${route.path}`);
        }
        seen.add(route.path);
    }

    return routes;
}
