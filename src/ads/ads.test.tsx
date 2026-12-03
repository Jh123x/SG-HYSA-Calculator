import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdFreeProvider, useAdFree } from "./AdFreeProvider";
import { AdsBootstrap } from "./AdsBootstrap";
import {
    AD_FREE_STORAGE_KEY,
    clearEntitlement,
    parseEntitlement,
    readEntitlement,
    writeEntitlement,
    type AdFreeEntitlement,
    type EntitlementStorage,
} from "./entitlement";

const makeStorage = (): EntitlementStorage => {
    const values = new Map<string, string>();
    return {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => {
            values.set(key, value);
        },
        removeItem: (key) => {
            values.delete(key);
        },
    };
};

const Probe = () => {
    const { status, adFree } = useAdFree();
    return <span>{`${status}:${adFree}`}</span>;
};

const ApplyButton = () => {
    const { applyEntitlement } = useAdFree();
    return (
        <button
            onClick={() =>
                applyEntitlement({
                    version: 1,
                    adFree: true,
                    source: "manual",
                })
            }
        >
            apply
        </button>
    );
};

beforeEach(() => {
    localStorage.clear();
});

describe("entitlement cache", () => {
    it("defaults to ads-on for missing or malformed values", () => {
        expect(parseEntitlement(null).adFree).toBe(false);
        expect(parseEntitlement("not json").adFree).toBe(false);
        expect(parseEntitlement('{"version":2,"adFree":true}').adFree).toBe(false);
        expect(parseEntitlement('{"version":1,"adFree":"yes"}').adFree).toBe(false);
    });

    it("keeps a valid Firebase flag", () => {
        expect(
            parseEntitlement(
                '{"version":1,"adFree":true,"source":"firebase","uid":"uid-1","since":"2026-01-01T00:00:00.000Z"}',
            ),
        ).toEqual({
            version: 1,
            adFree: true,
            source: "firebase",
            uid: "uid-1",
            since: "2026-01-01T00:00:00.000Z",
        });
    });

    it("ignores an unknown source rather than rejecting the flag", () => {
        expect(
            parseEntitlement('{"version":1,"adFree":true,"source":"bogus"}'),
        ).toEqual({ version: 1, adFree: true });
    });

    it("round-trips through storage and clears", () => {
        const storage = makeStorage();
        const entitlement: AdFreeEntitlement = {
            version: 1,
            adFree: true,
            source: "firebase",
            uid: "uid-1",
        };
        writeEntitlement(entitlement, storage);
        expect(readEntitlement(storage)).toEqual(entitlement);

        clearEntitlement(storage);
        expect(readEntitlement(storage).adFree).toBe(false);
    });

    it("does not throw when storage access fails", () => {
        const broken: EntitlementStorage = {
            getItem: () => {
                throw new Error("blocked");
            },
            setItem: () => {
                throw new Error("blocked");
            },
            removeItem: () => {
                throw new Error("blocked");
            },
        };
        expect(readEntitlement(broken).adFree).toBe(false);
        expect(() =>
            writeEntitlement({ version: 1, adFree: true }, broken),
        ).not.toThrow();
        expect(() => clearEntitlement(broken)).not.toThrow();
    });
});

describe("AdFreeProvider", () => {
    it("resolves immediately from the cache when no Firebase resolver is given", () => {
        localStorage.setItem(
            AD_FREE_STORAGE_KEY,
            JSON.stringify({ version: 1, adFree: true, source: "firebase" }),
        );

        render(
            <AdFreeProvider>
                <Probe />
            </AdFreeProvider>,
        );

        expect(screen.getByText("ready:true")).toBeTruthy();
    });

    it("waits for the Firebase resolver before becoming ready", async () => {
        let resolve!: (value: AdFreeEntitlement) => void;
        const loadEntitlement = vi.fn(
            () =>
                new Promise<AdFreeEntitlement>((r) => {
                    resolve = r;
                }),
        );

        render(
            <AdFreeProvider loadEntitlement={loadEntitlement}>
                <Probe />
            </AdFreeProvider>,
        );

        expect(screen.getByText("loading:false")).toBeTruthy();

        await act(async () => {
            resolve({ version: 1, adFree: true, source: "firebase" });
        });

        expect(await screen.findByText("ready:true")).toBeTruthy();
        expect(readEntitlement().adFree).toBe(true);
    });

    it("falls back to the cached value when the resolver rejects", async () => {
        const loadEntitlement = vi
            .fn<() => Promise<AdFreeEntitlement>>()
            .mockRejectedValue(new Error("offline"));

        render(
            <AdFreeProvider loadEntitlement={loadEntitlement}>
                <Probe />
            </AdFreeProvider>,
        );

        expect(await screen.findByText("ready:false")).toBeTruthy();
    });

    it("persists an applied entitlement", () => {
        render(
            <AdFreeProvider>
                <Probe />
                <ApplyButton />
            </AdFreeProvider>,
        );

        fireEvent.click(screen.getByRole("button", { name: "apply" }));

        expect(screen.getByText("ready:true")).toBeTruthy();
        expect(readEntitlement()).toEqual({
            version: 1,
            adFree: true,
            source: "manual",
        });
    });
});

describe("AdsBootstrap", () => {
    it("loads ads when ready and not ad-free", () => {
        const load = vi.fn();
        render(
            <AdFreeProvider initialEntitlement={{ version: 1, adFree: false }}>
                <AdsBootstrap enabled load={load} />
            </AdFreeProvider>,
        );
        expect(load).toHaveBeenCalledTimes(1);
    });

    it("does not load ads for an ad-free account", () => {
        const load = vi.fn();
        render(
            <AdFreeProvider initialEntitlement={{ version: 1, adFree: true }}>
                <AdsBootstrap enabled load={load} />
            </AdFreeProvider>,
        );
        expect(load).not.toHaveBeenCalled();
    });

    it("does not load ads while the flag is still loading", async () => {
        let resolve!: (value: AdFreeEntitlement) => void;
        const loadEntitlement = vi.fn(
            () =>
                new Promise<AdFreeEntitlement>((r) => {
                    resolve = r;
                }),
        );
        const load = vi.fn();

        render(
            <AdFreeProvider loadEntitlement={loadEntitlement}>
                <AdsBootstrap enabled load={load} />
            </AdFreeProvider>,
        );
        expect(load).not.toHaveBeenCalled();

        await act(async () => {
            resolve({ version: 1, adFree: false });
        });
        await waitFor(() => expect(load).toHaveBeenCalledTimes(1));
    });

    it("never loads ads when the build switch is off", () => {
        const load = vi.fn();
        render(
            <AdFreeProvider initialEntitlement={{ version: 1, adFree: false }}>
                <AdsBootstrap enabled={false} load={load} />
            </AdFreeProvider>,
        );
        expect(load).not.toHaveBeenCalled();
    });
});
