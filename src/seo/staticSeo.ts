/**
 * Canonical SEO tags for every static route.
 *
 * `STATIC_ROUTE_SEO` is a `Record<StaticRouteId, …>`, so adding a route to
 * `STATIC_ROUTES` fails `npx tsc --noEmit` until its builder exists. Each
 * builder's `path` is also checked against the registered path at runtime, so
 * a copy-pasted builder cannot silently canonicalise the wrong URL.
 */

import type { Article } from "@/data/articles";
import type { FaqEntry } from "@/data/faq";
import type { FaqSchemaEntry, SchemaAccount } from "./site";
import { STATIC_ROUTES, type StaticRouteId } from "./staticRoutes";
import {
    articlesSeo,
    changelogSeo,
    compareSeo,
    dataSeo,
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

export interface StaticSeoContext {
    readonly accounts: readonly SchemaAccount[];
    readonly latestRate: string;
    readonly latestFeature: string;
    readonly articles: readonly Article[];
    readonly faqEntries: readonly FaqEntry[];
    readonly faqLastVerified: string;
    readonly guideFaq: readonly FaqSchemaEntry[];
}

const STATIC_ROUTE_SEO: Record<
    StaticRouteId,
    (context: StaticSeoContext) => SeoConfig
> = {
    home: ({ accounts }) => homeSeo(accounts),
    guide: ({ guideFaq, accounts, latestRate }) =>
        guideSeo(guideFaq, accounts, guideDateModified(latestRate)),
    articles: ({ articles, latestFeature }) =>
        articlesSeo(articles, latestFeature),
    changelog: ({ latestFeature }) => changelogSeo(latestFeature),
    lookup: () => lookupSeo(),
    history: ({ latestRate }) => historySeo(latestRate),
    data: ({ latestRate }) => dataSeo(latestRate),
    compare: ({ latestRate }) => compareSeo(latestRate),
    faq: ({ faqEntries, faqLastVerified }) =>
        faqSeo(faqEntries, faqLastVerified),
    tiers: () => tiersSeo(),
    optimize: ({ latestRate }) => optimizeSeo(latestRate),
    walkthrough: () => walkthroughSeo(),
    legal: () => legalSeo(),
};

/** Build the SEO config for every static route, in sitemap order. */
export function staticSeoConfigs(context: StaticSeoContext): SeoConfig[] {
    return STATIC_ROUTES.map((route) => {
        const config = STATIC_ROUTE_SEO[route.id](context);
        if (config.path !== route.path) {
            throw new Error(
                `Static route "${route.id}" is registered at ${route.path}, ` +
                    `but its SEO builder emits ${config.path}.`,
            );
        }
        return config;
    });
}
