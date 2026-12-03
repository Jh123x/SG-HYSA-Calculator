/**
 * Account-derived SEO helpers.
 *
 * Kept separate from `site.ts` so pages that do not render the account list
 * (FAQ, walkthrough) never pull the bank registry into their bundle.
 */

import { banks } from "../data/banks";
import { todayISO } from "../logic/dates";
import {
  buildHomeStructuredData as buildHomeGraph,
  type SchemaAccount,
} from "./site";

/** Every registered account, shaped for structured data. */
export function schemaAccounts(): SchemaAccount[] {
  return Object.entries(banks).map(([slug, bank]) => ({
    name: bank.name,
    path: `/bank/${slug}`,
    factors: bank.factors,
  }));
}

/**
 * Newest effective date across every account, capped at today.
 * Used as `dateModified` so crawlers can see the data freshness.
 */
export function latestRateDate(today: string = todayISO()): string {
  let latest = "";
  for (const bank of Object.values(banks)) {
    for (const snapshot of bank.history) {
      if (snapshot.effectiveDate <= today && snapshot.effectiveDate > latest) {
        latest = snapshot.effectiveDate;
      }
    }
  }
  return latest || today;
}

/** Homepage schema, including the full `ItemList` of accounts. */
export function buildHomeStructuredData(today: string = todayISO()): object {
  return buildHomeGraph(schemaAccounts(), today);
}
