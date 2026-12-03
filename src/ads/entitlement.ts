/**
 * Cached ad-free entitlement.
 *
 * The authoritative flag lives in Firebase, on the signed-in user's account.
 * This module only caches the last known value so the page can avoid a
 * visible "ads on, then off" flash while the Firebase lookup is in flight.
 *
 * TRUST BOUNDARY: localStorage is user-controlled. It is a cache and a local
 * testing aid, never proof that the account has the flag. The Firebase value
 * must always win once it resolves.
 */

export const AD_FREE_STORAGE_KEY = "hysa_ad_free";

export type AdFreeSource = "firebase" | "donation" | "manual";

export interface AdFreeEntitlement {
    version: 1;
    /** True when the signed-in account has the ad-free flag. */
    adFree: boolean;
    source?: AdFreeSource;
    /** Firebase uid the flag belongs to. */
    uid?: string;
    /** ISO timestamp of when the flag was granted. */
    since?: string;
}

/** Safe default: no account, no flag, ads on. */
export const NO_ENTITLEMENT: AdFreeEntitlement = Object.freeze({
    version: 1,
    adFree: false,
});

/** The subset of Storage used here, so tests can pass a plain object. */
export type EntitlementStorage = Pick<
    Storage,
    "getItem" | "setItem" | "removeItem"
>;

const browserStorage = (): EntitlementStorage | undefined => {
    try {
        if (typeof window === "undefined") return undefined;
        return window.localStorage;
    } catch {
        // Storage can throw in private mode / sandboxed iframes.
        return undefined;
    }
};

const isSource = (value: unknown): value is AdFreeSource =>
    value === "firebase" || value === "donation" || value === "manual";

/**
 * Parse a cached value defensively. Anything unexpected downgrades to the
 * default (ads on) rather than throwing during render.
 */
export function parseEntitlement(raw: string | null): AdFreeEntitlement {
    if (!raw) return { ...NO_ENTITLEMENT };

    try {
        const parsed = JSON.parse(raw) as Partial<AdFreeEntitlement> | null;
        if (
            !parsed ||
            typeof parsed !== "object" ||
            parsed.version !== 1 ||
            typeof parsed.adFree !== "boolean"
        ) {
            return { ...NO_ENTITLEMENT };
        }

        return {
            version: 1,
            adFree: parsed.adFree,
            ...(isSource(parsed.source) ? { source: parsed.source } : {}),
            ...(typeof parsed.uid === "string" ? { uid: parsed.uid } : {}),
            ...(typeof parsed.since === "string" ? { since: parsed.since } : {}),
        };
    } catch {
        return { ...NO_ENTITLEMENT };
    }
}

export function readEntitlement(
    storage: EntitlementStorage | undefined = browserStorage(),
): AdFreeEntitlement {
    if (!storage) return { ...NO_ENTITLEMENT };
    try {
        return parseEntitlement(storage.getItem(AD_FREE_STORAGE_KEY));
    } catch {
        return { ...NO_ENTITLEMENT };
    }
}

export function writeEntitlement(
    entitlement: AdFreeEntitlement,
    storage: EntitlementStorage | undefined = browserStorage(),
): void {
    if (!storage) return;
    try {
        storage.setItem(AD_FREE_STORAGE_KEY, JSON.stringify(entitlement));
    } catch {
        // A full or disabled storage must not break the page.
    }
}

export function clearEntitlement(
    storage: EntitlementStorage | undefined = browserStorage(),
): void {
    if (!storage) return;
    try {
        storage.removeItem(AD_FREE_STORAGE_KEY);
    } catch {
        // Ignore.
    }
}
