import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (path: string): string => readFileSync(path, "utf8");

/**
 * Guards the static SEO surface that lives outside React: the document shell,
 * the host-level 404 fallback and the cache-header rules.
 */
describe("static SEO files", () => {
  it("leaves the page H1 to the React app", () => {
    const html = read("index.html");
    expect(html.match(/<h1\b/g) ?? []).toHaveLength(0);
  });

  it("returns a real 404 for unknown paths and keeps SPA routes at 200", () => {
    const redirects = read("public/_redirects");
    expect(redirects).toMatch(/^\/\*\s+\/404\.html\s+404\s*$/m);
    expect(redirects).toMatch(/^\/bank\/\*\s+\/index\.html\s+200\s*$/m);
    expect(redirects).toMatch(/^\/history\s+\/index\.html\s+200\s*$/m);
    expect(redirects).toMatch(
      /^\/high-yield-savings-account-singapore\s+\/index\.html\s+200\s*$/m,
    );
    expect(redirects).toMatch(/^\/articles\s+\/index\.html\s+200\s*$/m);
    expect(redirects).toMatch(/^\/articles\/\*\s+\/index\.html\s+200\s*$/m);
    expect(redirects).toMatch(/^\/lookup\s+\/index\.html\s+200\s*$/m);
  });

  it("keeps the custom 404 page out of the index", () => {
    const notFound = read("public/404.html");
    expect(notFound).toContain('content="noindex, follow"');
    expect(notFound.match(/<h1\b/g) ?? []).toHaveLength(1);
  });

  it("caches fingerprinted build assets for a year", () => {
    const headers = read("public/_headers");
    expect(headers).toMatch(/\/assets\/\*[\s\S]*?max-age=31536000/);
    expect(headers).toMatch(/Netlify-CDN-Cache-Control/);
  });
});
