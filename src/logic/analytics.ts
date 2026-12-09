/**
 * Conversion-event helpers for the GTM-managed GA4 property.
 *
 * Page views are owned by GTM's enhanced measurement, so this module only
 * sends intent events. Profile values are financial data: every event payload
 * is checked against the `Profile` field names and the values currently in the
 * calculator before it can reach `window.dataLayer`.
 *
 * Development builds throw on a violation so a bad call is caught in tests and
 * locally. Production builds drop the event entirely — never send a partial
 * payload with the sensitive parameter removed.
 */

import { STORE_KEY } from "@/consts/keys";
import { NewProfile, type Profile } from "@/types/profile";

export type AnalyticsParams = Record<string, unknown>;

const PROFILE_FIELDS = Object.keys(NewProfile({})) as (keyof Profile)[];
const PROFILE_DEFAULTS = NewProfile({});

/**
 * Parameter names that must never be forwarded. Profile field names are
 * derived automatically; the aliases catch lowercase/plural variants that a
 * hand-written call site might use.
 */
const FORBIDDEN_NAMES = new Set<string>([
  ...PROFILE_FIELDS.map((field) => field.toLowerCase()),
  "savings",
  "salary",
  "age",
  "spend",
  "spending",
]);

const ENGAGED_SESSION_KEY = "hysa_calculator_engaged";

const isDevBuild = (): boolean => {
    if (typeof import.meta === "undefined") return true;
    const env = import.meta.env as ImportMetaEnv | undefined;
    return env?.DEV ?? true;
};

/** Current profile values that must not appear in any event payload. */
const knownProfileValues = (): Set<string> => {
    const values = new Set<string>();

    const shared = typeof window !== "undefined" ? window.__hysaSharedProfile : undefined;
    if (shared) {
        for (const [key, value] of Object.entries(shared)) {
            if (FORBIDDEN_NAMES.has(key.toLowerCase())) values.add(String(value));
        }
    }

    try {
        const raw = window.localStorage.getItem(STORE_KEY);
        if (!raw) return values;
        const stored = JSON.parse(raw) as Partial<Profile>;
        for (const field of PROFILE_FIELDS) {
            const value = stored[field];
            if (value === undefined || value === PROFILE_DEFAULTS[field]) continue;
            values.add(String(value));
        }
    } catch {
        // Ignore malformed storage: it must not break analytics.
    }

    return values;
};

const valueViolation = (
    value: unknown,
    path: string,
    forbiddenValues: Set<string>,
    seen: WeakSet<object>,
): string | null => {
    if (typeof value === "string") {
        const normalised = value.toLowerCase();
        if (FORBIDDEN_NAMES.has(normalised)) {
            return `${path} contains a profile field name`;
        }
        if (forbiddenValues.has(value)) {
            return `${path} contains a profile value`;
        }
        return null;
    }

    if (typeof value === "number") {
        return forbiddenValues.has(String(value))
            ? `${path} contains a profile value`
            : null;
    }

    if (typeof value === "boolean") {
        // Boolean profile fields (NTUC member, referred customer, Shopee VIP)
        // are condition values; none of the events needs one.
        return `${path} contains a boolean condition value`;
    }

    if (value === null || value === undefined) return null;

    if (typeof value === "object") {
        if (seen.has(value)) return null;
        seen.add(value);

        if (Array.isArray(value)) {
            for (let i = 0; i < value.length; i++) {
                const violation = valueViolation(
                    value[i],
                    `${path}[${i}]`,
                    forbiddenValues,
                    seen,
                );
                if (violation) return violation;
            }
            return null;
        }

        for (const [key, nested] of Object.entries(value)) {
            if (FORBIDDEN_NAMES.has(key.toLowerCase())) {
                return `${path}.${key} is a profile field`;
            }
            const violation = valueViolation(
                nested,
                `${path}.${key}`,
                forbiddenValues,
                seen,
            );
            if (violation) return violation;
        }
        return null;
    }

    return `${path} uses an unsupported value type`;
};

/** Returns a human-readable reason when a payload contains profile data. */
const findProfileLeak = (params: AnalyticsParams): string | null => {
    const forbiddenValues = knownProfileValues();
    const seen = new WeakSet<object>();

    for (const [key, value] of Object.entries(params)) {
        if (FORBIDDEN_NAMES.has(key.toLowerCase())) {
            return `"${key}" is a profile field name`;
        }
        const violation = valueViolation(
            value,
            `"${key}"`,
            forbiddenValues,
            seen,
        );
        if (violation) return violation;
    }

    return null;
};

/**
 * Push one GA4 event to the GTM data layer.
 *
 * - No data layer (tests, SSR, blocked GTM) => silent no-op.
 * - Profile field names or values in the payload => throw in dev, drop in prod.
 */
export const track = (
    event: string,
    params: AnalyticsParams = {},
): boolean => {
    const leak = FORBIDDEN_NAMES.has(event.toLowerCase())
        ? `the event name "${event}" is a profile field name`
        : findProfileLeak(params);
    if (leak) {
        const message = `Refusing to send analytics event "${event}": ${leak}`;
        if (isDevBuild()) throw new Error(message);
        return false;
    }

    if (typeof window === "undefined" || !Array.isArray(window.dataLayer)) {
        return false;
    }

    const payload: Record<string, unknown> = { event };
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) payload[key] = value;
    }
    window.dataLayer.push(payload);
    return true;
};

/** Emit `calculator_engaged` on the first profile edit of a browser session. */
export const trackCalculatorEngaged = (): void => {
    try {
        if (window.sessionStorage.getItem(ENGAGED_SESSION_KEY) === "1") {
            return;
        }
        window.sessionStorage.setItem(ENGAGED_SESSION_KEY, "1");
    } catch {
        // Private mode / blocked storage: still send once for this page view.
    }
    track("calculator_engaged");
};
