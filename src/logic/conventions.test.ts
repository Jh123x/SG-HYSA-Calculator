/**
 * Architecture tripwires for conventions that only CI used to catch.
 *
 * Each check fails in the fast `test:ci` job instead of waiting for a browser
 * job or a manual review, and names the offender so the fix is obvious.
 */

import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const SRC_DIR = resolve("src");

function sourceFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = `${dir}/${entry.name}`;
        if (entry.isDirectory()) return sourceFiles(path);
        return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
    });
}

const FILES = sourceFiles(SRC_DIR);
const relativePath = (file: string) =>
    file.slice(SRC_DIR.length + 1).replace(/\\/g, "/");
const isTest = (file: string) => /\.test\.(ts|tsx)$/.test(file);

const filesMatching = (pattern: RegExp, options: { tests?: boolean } = {}) =>
    FILES.filter((file) => options.tests || !isTest(file))
        .filter((file) => pattern.test(readFileSync(file, "utf8")))
        .map(relativePath);

describe("architecture guards", () => {
    it("writes to the GTM data layer only through analytics.track()", () => {
        const offenders = filesMatching(/dataLayer\s*\.push\b/).filter(
            (file) => file !== "logic/analytics.ts",
        );

        expect(offenders).toEqual([]);
    });

    it("reloads the page only through reloadPage()", () => {
        const offenders = filesMatching(/\.reload\s*\(/).filter(
            (file) => file !== "logic/pageReload.ts",
        );

        expect(offenders).toEqual([]);
    });

    it("never stubs the unforgeable location global", () => {
        // jsdom's `location` cannot be redefined under the `vmThreads` pool;
        // mock `@/logic/pageReload` instead.
        const offenders = filesMatching(
            /stubGlobal\s*\(\s*["']location["']/,
            { tests: true },
        );

        expect(offenders).toEqual([]);
    });

    it("leaves page views to GTM enhanced measurement", () => {
        const offenders = filesMatching(
            /track\s*\(\s*["'](?:page_view|pageview)["']/,
        );

        expect(offenders).toEqual([]);
    });

    it("imports re-exported symbols from the module that defines them", () => {
        // Forwarding exports remain for compatibility, but internal imports
        // should point at the source so dependency direction stays obvious.
        const reexported: Record<string, readonly string[]> = {
            "@/banks": [
                "Account",
                "AccountInfo",
                "Bank",
                "BankInfo",
                "BankRegistry",
                "DerivedCurrent",
                "FinancialInstitution",
                "InstitutionInfo",
                "MasRegistration",
                "NonBankProvider",
                "RateSnapshot",
                "deriveCurrentFromHistory",
            ],
            "@/logic/optimizeFormat": ["formatMoney"],
            "@/data/articles": ["ARTICLE_CATEGORY_LABELS", "articlePath"],
            "@/logic/history": ["deriveRateNodes", "RateNode"],
            "@/Components/ShareButton": ["buildShareText", "formatShareDate"],
            "@/Layout": ["LayoutContext"],
        };

        const canonicalModule = (specifier: string): string | undefined => {
            if (reexported[specifier]) return specifier;
            if (specifier.endsWith("/optimizeFormat")) {
                return "@/logic/optimizeFormat";
            }
            if (specifier.endsWith("/ShareButton")) {
                return "@/Components/ShareButton";
            }
            if (specifier.endsWith("/articleMeta")) return undefined;
            if (specifier.endsWith("/articles")) return "@/data/articles";
            if (specifier.endsWith("/history")) return "@/logic/history";
            if (specifier.endsWith("/Layout")) return "@/Layout";
            return undefined;
        };

        const offenders: string[] = [];
        for (const file of FILES) {
            const source = readFileSync(file, "utf8");
            const importPattern =
                /import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+["']([^"']+)["']/g;
            let match: RegExpExecArray | null;
            while ((match = importPattern.exec(source)) !== null) {
                const module = canonicalModule(match[2]);
                if (!module) continue;
                const names = match[1]
                    .split(",")
                    .map((name: string) =>
                        name
                            .trim()
                            .replace(/^type\s+/, "")
                            .split(/\s+as\s+/)[0],
                    )
                    .filter(Boolean);
                const indirect = names.filter((name: string) =>
                    reexported[module].includes(name),
                );
                if (indirect.length > 0) {
                    offenders.push(
                        `${relativePath(file)} imports ${indirect.join(", ")} from ${match[2]}`,
                    );
                }
            }
        }

        expect(offenders).toEqual([]);
    });
});
