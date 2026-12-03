/**
 * Bank slug utilities.
 *
 * Banks are now keyed by slug (e.g. "uob-one-account") in the data
 * layer, so slug ↔ display name conversion is a simple lookup in the
 * bank registry.
 */

import { bankRegistry } from "../banks";

/**
 * Sentinel slug returned by slugToBankName when the input slug
 * does not match any known bank.  Contains underscores so it
 * can never collide with a real slug (which only has hyphens).
 */
export const ERROR_SLUG = "__error__";

/**
 * Convert a bank slug to its display name.
 * Returns the {@link ERROR_SLUG} sentinel when no bank matches.
 */
export function slugToBankName(slug: string): string {
  return bankRegistry.getAccount(slug)?.name ?? ERROR_SLUG;
}

/**
 * Validate that a slug corresponds to a known bank.
 */
export function isValidSlug(slug: string): boolean {
  return bankRegistry.isValidAccountSlug(slug);
}
