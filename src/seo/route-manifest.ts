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
import { COMPARISONS } from "@/data/comparisons";
import { FAQ_LAST_VERIFIED, FULL_FAQ } from "@/data/faq";
import { GUIDE_FAQ } from "@/data/guide";
import { latestRateDate, schemaAccounts } from "./accounts";
import {
    accountSeo,
    articleSeo,
    articlesSeo,
    bankSeo,
    changelogSeo,
    compareIndexSeo,
    comparisonSeo,
    faqSeo,
    guideDateModified,
    guideSeo,
    historySeo,
    homeSeo,
    legalSeo,
    lookupSeo,
    optimizeSeo,
    tiersSeo,
    walkthroughSeo,
} from "./routes";
import type { SeoConfig } from "./useSeo";

/**
 * Every canonical, indexable route in the site. Unknown/legacy URLs are
 * deliberately excluded because they render the in-app 404 view with
 * `noindex`.
 */
export function prerenderRoutes(): SeoConfig[] {
    const accounts = schemaAccounts();
    const latestRate = latestRateDate();
    const latestFeature = latestChangelogDate();

    const routes: SeoConfig[] = [
        homeSeo(accounts),
        historySeo(latestRate),
        faqSeo(FULL_FAQ, FAQ_LAST_VERIFIED),
        optimizeSeo(latestRate),
        walkthroughSeo(),
        tiersSeo(),
        lookupSeo(),
        legalSeo(),
        articlesSeo(ARTICLES, latestFeature),
        changelogSeo(latestFeature),
        compareIndexSeo(COMPARISONS),
        guideSeo(GUIDE_FAQ, accounts, guideDateModified(latestRate)),
        ...ARTICLES.map(articleSeo),
        ...COMPARISONS.map(comparisonSeo),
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
