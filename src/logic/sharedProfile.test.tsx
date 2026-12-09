import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { App } from "@/App";
import { STORE_KEY } from "@/consts/keys";
import { NewProfile } from "@/types/profile";

const INDEX_HTML = readFileSync("index.html", "utf8");

const profileCleanupScript = (): string => {
    const match = INDEX_HTML.match(
        /<script data-hysa-profile-cleanup>([\s\S]*?)<\/script>/,
    );
    if (!match) throw new Error("index.html is missing the profile cleanup script");
    return match[1];
};

const profileFieldList = (): string[] => {
    const match = profileCleanupScript().match(
        /var PROFILE_FIELDS = (\[[\s\S]*?\]);/,
    );
    if (!match) throw new Error("cleanup script has no PROFILE_FIELDS list");
    return JSON.parse(match[1].replace(/,\s*\]/, "]")) as string[];
};

const runProfileCleanup = (): void => {
    // Execute the exact inline script the browser runs before GTM.
    new Function(profileCleanupScript())();
};

beforeEach(() => {
    window.history.replaceState(null, "", "/");
    window.dataLayer = [];
    localStorage.clear();
    sessionStorage.clear();
    delete window.__hysaNativeReplaceState;
    delete window.__hysaSharedProfile;
});

afterEach(() => {
    window.history.replaceState(null, "", "/");
    delete window.dataLayer;
    delete window.__hysaSharedProfile;
    localStorage.clear();
    sessionStorage.clear();
});

describe("shared profile URL cleanup", () => {
    it("keeps every Profile field in the inline script", () => {
        expect(profileFieldList()).toEqual(Object.keys(NewProfile({})));
    });

    it("strips profile fields before GTM while keeping unrelated params", () => {
        window.history.replaceState(
            null,
            "",
            "/?Savings=50000&Salary=6000&utm_source=share",
        );

        runProfileCleanup();

        expect(window.location.search).toBe("?utm_source=share");
        expect(window.__hysaSharedProfile).toEqual({
            Savings: "50000",
            Salary: "6000",
        });
    });

    it("uses the captured native replaceState when available", () => {
        const nativeReplaceState = (
            _state: unknown,
            _title: string,
            url?: string | URL | null,
        ) => {
            window.history.replaceState(null, "", url ?? "/");
        };
        const calls: string[] = [];
        window.__hysaNativeReplaceState = (state, title, url) => {
            calls.push(String(url ?? ""));
            nativeReplaceState(state, title, url);
        };
        window.history.replaceState(null, "", "/?Savings=50000&flow=eir");

        runProfileCleanup();

        expect(calls).toEqual(["/?flow=eir"]);
        expect(window.location.search).toBe("?flow=eir");
    });

    it("renders a shared profile with a clean URL and no profile values in dataLayer", async () => {
        window.history.replaceState(
            null,
            "",
            "/?Savings=50000&Salary=6000&utm_source=share",
        );

        runProfileCleanup();
        render(<App />);

        const savings = await screen.findByLabelText("Savings", {}, { timeout: 15_000 });
        expect((savings as HTMLInputElement).value).toBe("50000");

        await waitFor(() =>
            expect(window.location.search).toBe("?utm_source=share"),
        );
        // Let the lazy chart settle so its suspended chunk does not resolve
        // after the test ends, then give the debounced URL writer time to run.
        await waitFor(
            () =>
                expect(
                    document.querySelector(
                        '[data-walkthrough="interest-graph"]',
                    ),
                ).not.toBeNull(),
            { timeout: 15_000 },
        );
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 250));
        });
        expect(window.location.search).toBe("?utm_source=share");

        expect(JSON.stringify(window.dataLayer ?? [])).not.toContain("50000");
        expect(JSON.stringify(window.dataLayer ?? [])).not.toContain("6000");

        const stored = JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}");
        expect(stored.Savings).toBe(50000);
        expect(stored.Salary).toBe(6000);
    }, 20_000);

    it("falls back to the query string when the cleanup script did not run", async () => {
        window.history.replaceState(null, "", "/?Savings=25000");

        render(<App />);

        const savings = await screen.findByLabelText("Savings", {}, { timeout: 15_000 });
        expect((savings as HTMLInputElement).value).toBe("25000");
        await waitFor(
            () =>
                expect(
                    document.querySelector(
                        '[data-walkthrough="interest-graph"]',
                    ),
                ).not.toBeNull(),
            { timeout: 15_000 },
        );
    }, 20_000);
});
