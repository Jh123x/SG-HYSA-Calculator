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
});
