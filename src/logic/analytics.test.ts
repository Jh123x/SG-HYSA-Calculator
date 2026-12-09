import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { track, trackCalculatorEngaged } from "./analytics";

const payloads = (): Array<Record<string, unknown>> => window.dataLayer ?? [];

beforeEach(() => {
    window.dataLayer = [];
    localStorage.clear();
    sessionStorage.clear();
    delete window.__hysaSharedProfile;
});

afterEach(() => {
    delete window.dataLayer;
    delete window.__hysaSharedProfile;
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
});

describe("track", () => {
    it("pushes known-safe events to the data layer", () => {
        expect(track("guide_cta_click")).toBe(true);

        expect(payloads()).toEqual([{ event: "guide_cta_click" }]);
    });

    it("forwards only scalar, non-profile parameters", () => {
        track("sort_changed", { column: "name" });

        expect(payloads()).toEqual([
            { event: "sort_changed", column: "name" },
        ]);
    });

    it("is a no-op when the GTM data layer is absent", () => {
        delete window.dataLayer;

        expect(() => track("guide_cta_click")).not.toThrow();
        expect(track("guide_cta_click")).toBe(false);
    });

    it("throws in development when a profile field name is a key", () => {
        expect(() => track("test_event", { Savings: 50_000 })).toThrow(
            /profile field name/i,
        );
        expect(payloads()).toEqual([]);
    });

    it("throws in development for lowercase and plural profile aliases", () => {
        expect(() => track("test_event", { savings: 1 })).toThrow();
        expect(() => track("test_event", { salary: 1 })).toThrow();
        expect(() => track("test_event", { age: 1 })).toThrow();
        expect(() => track("test_event", { spend: 1 })).toThrow();
        expect(() => track("test_event", { spending: 1 })).toThrow();
        expect(payloads()).toEqual([]);
    });

    it("throws in development when a profile field name is a value", () => {
        expect(() => track("test_event", { slug: "Savings" })).toThrow(
            /profile field name/i,
        );
        expect(payloads()).toEqual([]);
    });

    it("throws in development when the current profile value is forwarded", () => {
        // Mock the read instead of persisting a fixture: CodeQL treats
        // writing profile data to localStorage as clear-text storage.
        vi.spyOn(window.localStorage, "getItem").mockReturnValue(
            JSON.stringify({ GiroTransactions: 3, LoanInstallment: 1_500 }),
        );

        expect(() => track("test_event", { value: 3 })).toThrow(
            /profile value/i,
        );
        expect(() => track("test_event", { value: "1500" })).toThrow(
            /profile value/i,
        );
        expect(payloads()).toEqual([]);
    });

    it("refuses boolean condition values", () => {
        expect(() =>
            track("test_event", { flag: true }),
        ).toThrow(/boolean condition/i);
        expect(payloads()).toEqual([]);
    });

    it("refuses a profile field name used as the event name", () => {
        expect(() => track("Savings")).toThrow(/profile field name/i);
        expect(payloads()).toEqual([]);
    });

    it("scans nested objects and arrays", () => {
        expect(() =>
            track("test_event", { meta: { Savings: 1 } }),
        ).toThrow(/profile field/i);
        expect(() =>
            track("test_event", { meta: ["IsNTUCMember"] }),
        ).toThrow(/profile field name/i);
        expect(payloads()).toEqual([]);
    });

    it("drops the whole event in production instead of throwing", () => {
        vi.stubEnv("DEV", false);

        expect(() =>
            track("test_event", { Savings: 50_000 }),
        ).not.toThrow();
        expect(track("test_event", { Savings: 50_000 })).toBe(false);
        expect(payloads()).toEqual([]);
    });
});

describe("trackCalculatorEngaged", () => {
    it("emits once per session", () => {
        trackCalculatorEngaged();
        trackCalculatorEngaged();

        expect(payloads()).toEqual([{ event: "calculator_engaged" }]);
    });

    it("emits again in a new session", () => {
        trackCalculatorEngaged();
        sessionStorage.clear();
        trackCalculatorEngaged();

        expect(
            payloads().filter((event) => event.event === "calculator_engaged"),
        ).toHaveLength(2);
    });
});
