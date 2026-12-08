import { describe, expect, it } from "vitest";
import { bankRegistry } from "@/banks";
import { todayISO } from "@/logic/dates";
import { GUIDE_PATH } from "@/seo/site";
import {
    CHANGELOG_ENTRIES,
    CHANGELOG_REPO_URL,
    changelogPrUrl,
    latestChangelogDate,
} from "./changelog";

const STATIC_PATHS = new Set([
    "/",
    "/history",
    "/faq",
    "/lookup",
    "/tiers",
    "/optimize",
    "/walkthrough",
    "/articles",
    "/changelog",
    GUIDE_PATH,
]);

const ACCOUNT_PATHS = new Set(
    bankRegistry.accounts.map(
        (account) => bankRegistry.getAccountPath(account.slug) ?? "",
    ),
);

describe("calculator changelog", () => {
    it("is ordered newest-first with valid ISO merge dates", () => {
        const today = todayISO();
        for (const entry of CHANGELOG_ENTRIES) {
            expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            expect(entry.date <= today).toBe(true);
        }

        const dates = CHANGELOG_ENTRIES.map((entry) => entry.date);
        expect(dates).toEqual([...dates].sort().reverse());
        expect(latestChangelogDate()).toBe(dates[0]);
    });

    it("references each feature pull request exactly once", () => {
        const prs = CHANGELOG_ENTRIES.map((entry) => entry.pr);
        expect(new Set(prs).size).toBe(prs.length);
        for (const entry of CHANGELOG_ENTRIES) {
            expect(Number.isInteger(entry.pr)).toBe(true);
            expect(entry.pr).toBeGreaterThan(0);
            expect(changelogPrUrl(entry)).toBe(
                `${CHANGELOG_REPO_URL}/pull/${entry.pr}`,
            );
        }
    });

    it("keeps every entry descriptive", () => {
        for (const entry of CHANGELOG_ENTRIES) {
            expect(entry.title.trim().length).toBeGreaterThan(0);
            expect(entry.description.trim().length).toBeGreaterThan(20);
        }
    });

    it("only links to routes the app actually serves", () => {
        for (const entry of CHANGELOG_ENTRIES) {
            for (const link of entry.links ?? []) {
                expect(
                    STATIC_PATHS.has(link.path) || ACCOUNT_PATHS.has(link.path),
                    `${link.path} (PR #${entry.pr})`,
                ).toBe(true);
                expect(link.label.trim().length).toBeGreaterThan(0);
            }
        }
    });
});
