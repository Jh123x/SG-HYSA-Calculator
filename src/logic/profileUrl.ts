import {
  type Profile,
  NewProfile,
  isValidProfileNumber,
} from "@/types/profile";

/** All Profile field names, derived from the type at runtime. */
const PROFILE_FIELDS = Object.keys(NewProfile({})) as (keyof Profile)[];

const defaults = NewProfile({});

/**
 * Serialize a Profile to a query string, omitting fields at their default values.
 * Returns only the `?key=value` portion (or empty string if nothing to serialize).
 *
 * Uses the Profile field name directly as the URL parameter key (e.g. ?Savings=50000).
 */
export const profileToSearch = (profile: Profile): string => {
  const params = new URLSearchParams();

  for (const field of PROFILE_FIELDS) {
    const value = profile[field];
    if (value === defaults[field]) continue;

    if (typeof value === "boolean") {
      params.set(field, value ? "1" : "0");
    } else {
      params.set(field, String(value));
    }
  }

  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

/**
 * Parse a raw query string (with or without leading `?`) into a Profile,
 * merging with defaults for any missing fields.
 *
 * Only URL params whose key matches a Profile field name are processed —
 * unrecognized params are silently ignored.
 */
export const searchToProfile = (rawSearch: string): Profile => {
  const params = new URLSearchParams(
    rawSearch.startsWith("?") ? rawSearch.slice(1) : rawSearch,
  );

  const profile = NewProfile({});

  for (const field of PROFILE_FIELDS) {
    const raw = params.get(field);
    if (raw === null) continue;

    // `Number("Infinity")` and `Number("1e999")` are not NaN; a non-finite
    // value serialises to `null` in localStorage and breaks the next load.
    const num = Number(raw);
    if (raw.trim() === "" || !isValidProfileNumber(num)) continue;

    if (typeof profile[field] === "boolean") {
      (profile as unknown as Record<string, unknown>)[field] = num !== 0;
    } else {
      (profile as unknown as Record<string, unknown>)[field] = num;
    }
  }

  return profile;
};

/** True when the query string contains at least one known profile field. */
export const hasProfileSearch = (rawSearch: string): boolean => {
  const params = new URLSearchParams(
    rawSearch.startsWith("?") ? rawSearch.slice(1) : rawSearch,
  );
  return PROFILE_FIELDS.some((field) => params.has(field));
};

/**
 * Rebuild a query string from `window.__hysaSharedProfile`.
 *
 * The inline cleanup script in `index.html` stores the raw values it removed
 * from the address bar. Filtering here as well keeps the app safe if a stale or
 * hand-written marker contains unrelated keys.
 */
export const sharedProfileToSearch = (
  shared: Record<string, string>,
): string => {
  const params = new URLSearchParams();
  for (const field of PROFILE_FIELDS) {
    const value = shared[field];
    if (value !== undefined) params.set(field, value);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

/**
 * Replace the profile fields in an existing query string while preserving
 * unrelated params (walkthrough flow/device, campaign tags, etc.).
 */
export const mergeProfileSearch = (
  profile: Profile,
  rawSearch: string,
): string => {
  const params = new URLSearchParams(
    rawSearch.startsWith("?") ? rawSearch.slice(1) : rawSearch,
  );
  for (const field of PROFILE_FIELDS) params.delete(field);
  const profileParams = new URLSearchParams(profileToSearch(profile));
  profileParams.forEach((value, key) => params.set(key, value));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

/**
 * Serialize a Profile to a full shareable URL (absolute).
 */
export const profileToUrl = (profile: Profile): string => {
  const origin = window.location.origin;
  const pathname = window.location.pathname;
  const search = profileToSearch(profile);
  return `${origin}${pathname}${search}`;
};
