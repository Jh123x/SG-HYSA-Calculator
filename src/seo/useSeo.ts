import { useEffect } from "react";
import { absoluteUrl } from "./site";

const SEO_ATTR = "data-seo";

export interface SeoConfig {
    /** Document title (also used for `og:title` / `twitter:title`). */
    title: string;
    /** Meta description (also used for `og:description` / `twitter:description`). */
    description: string;
    /** Canonical in-site path, e.g. `/history` or `/bank/ocbc/360-account`. */
    path: string;
    /** Open Graph type. Defaults to `website`. */
    ogType?: string;
    /** Exclude the page from search indexes (e.g. unknown bank slugs). */
    noindex?: boolean;
    /** JSON-LD payload. Replaces the previous route's structured data. */
    structuredData?: object;
}

function upsertMeta(
    attribute: "name" | "property",
    key: string,
    content: string,
): void {
    const selector = `meta[${attribute}="${key}"]`;
    let element = document.head.querySelector<HTMLMetaElement>(selector);
    if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
    }
    element.setAttribute(SEO_ATTR, key);
    element.setAttribute("content", content);
}

function setStructuredData(payload: object | undefined): void {
    const selector = `script[${SEO_ATTR}="structured-data"]`;
    const existing = document.head.querySelector<HTMLScriptElement>(selector);

    if (!payload) {
        existing?.remove();
        return;
    }

    const script = existing ?? document.createElement("script");
    if (!existing) {
        script.type = "application/ld+json";
        script.setAttribute(SEO_ATTR, "structured-data");
        document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(payload);
}

/**
 * Apply page metadata to the document head.
 *
 * Exported separately from {@link useSeo} so it can be unit-tested and reused
 * outside React. Tags are adopted in place rather than appended, which keeps
 * exactly one title, description and canonical link on the page.
 */
export function applySeo(config: SeoConfig): void {
    if (typeof document === "undefined") return;

    document.title = config.title;

    const robots = config.noindex
        ? "noindex, follow"
        : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
    upsertMeta("name", "description", config.description);
    upsertMeta("name", "robots", robots);
    upsertMeta("property", "og:title", config.title);
    upsertMeta("property", "og:description", config.description);
    upsertMeta("property", "og:url", absoluteUrl(config.path));
    upsertMeta("property", "og:type", config.ogType ?? "website");
    upsertMeta("name", "twitter:title", config.title);
    upsertMeta("name", "twitter:description", config.description);

    let canonical = document.head.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]',
    );
    if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", absoluteUrl(config.path));

    setStructuredData(config.structuredData);
}

/**
 * Declarative per-route SEO. Call once per page component, before any
 * conditional returns.
 */
export function useSeo(config: SeoConfig): void {
    // Serialise once so the effect only re-runs when the schema really changes.
    const serialised = config.structuredData
        ? JSON.stringify(config.structuredData)
        : "";

    useEffect(() => {
        applySeo({
            title: config.title,
            description: config.description,
            path: config.path,
            ogType: config.ogType,
            noindex: config.noindex,
            structuredData: serialised ? JSON.parse(serialised) : undefined,
        });
    }, [
        config.title,
        config.description,
        config.path,
        config.ogType,
        config.noindex,
        serialised,
    ]);
}
