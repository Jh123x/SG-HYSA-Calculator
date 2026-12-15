/**
 * Per-account action priorities for the Optimize page.
 *
 * The defaults are derived from the generated breakpoint tables: each
 * bank/account starts with only the fields that can actually produce an action
 * for it, ordered by a global preference (low/no-cost levers first, insurance,
 * investment and one-time loans last). Users can reorder each account's list
 * in the UI; the overrides are persisted in localStorage.
 */

import { bankRegistry } from "@/banks";
import { deriveCurrentFromHistory } from "@/banks/core/current_rate";
import { FIELDS } from "@/consts/fields";
import { OPTIMIZE_PRIORITIES_KEY } from "@/consts/keys";
import optimizeTablesJson from "@/data/optimizeTables.json";
import type { OptimizeTablesFile } from "./optimizeProbe";
import type { Profile } from "@/types/profile";
import type { ActionPriorities, ActionPriorityList } from "@/types/optimize";

const BANK_SLUGS = bankRegistry.accountSlugs;

const ALL_ACTION_FIELDS = FIELDS.filter(
  (field) => field.key !== "Age",
).map((field) => field.key);

/**
 * Global preference order. Savings/salary/spending/GIRO and eligibility
 * toggles come first; insurance, investment and one-time loans are the last
 * resort by default.
 */
const DEFAULT_ACTION_ORDER: ActionPriorityList = [
  "Savings",
  "Salary",
  "Spending",
  "GiroTransactions",
  "MonthlyAccIncrease",
  "IsNTUCMember",
  "ReferredCustomer",
  "IsShopeeVip",
  "LoanInstallment",
  "PayNowReceived",
  "FXSpend",
  "Insurance",
  "Investment",
  "OneTimeLoan",
];

const tables = optimizeTablesJson as unknown as OptimizeTablesFile;

/** Fields that the current snapshot for an account can actually act on. */
function usedFieldsForSlug(slug: string): ActionPriorityList {
  const { lastUpdated } = deriveCurrentFromHistory(
    bankRegistry.requireAccount(slug).history,
  );
  const table = tables.bySlug?.[slug]?.[lastUpdated];
  if (!table) return [...DEFAULT_ACTION_ORDER];

  const used = new Set<keyof Profile>(["Savings"]);
  for (const field of ALL_ACTION_FIELDS) {
    if (field === "Savings") continue;
    if (field === "IsNTUCMember" || field === "ReferredCustomer" || field === "IsShopeeVip") {
      if (table.booleans.includes(field)) used.add(field);
      continue;
    }
    const breakpoints = table[field];
    if (Array.isArray(breakpoints) && breakpoints.length > 0) {
      used.add(field);
    }
  }

  return DEFAULT_ACTION_ORDER.filter((field) => used.has(field));
}

/** Code defaults, used whenever a user has not customised an account. */
export const DEFAULT_ACTION_PRIORITIES: ActionPriorities = Object.fromEntries(
  BANK_SLUGS.map((slug) => [slug, usedFieldsForSlug(slug)]),
);

/** Deep-ish copy so React state and the dialog never mutate the defaults. */
export function cloneActionPriorities(
  priorities: ActionPriorities,
): ActionPriorities {
  return Object.fromEntries(
    BANK_SLUGS.map((slug) => [
      slug,
      [...(priorities[slug] ?? DEFAULT_ACTION_PRIORITIES[slug] ?? [])],
    ]),
  );
}

/**
 * Validate and complete a stored priority configuration.
 *
 * Unknown fields, duplicates, missing accounts and missing fields are repaired
 * against the current defaults. A custom order is preserved for fields that
 * are still valid.
 */
export function normalizeActionPriorities(raw: unknown): ActionPriorities {
  const source =
    raw && typeof raw === "object"
      ? (raw as Record<string, unknown>)
      : {};

  const result: ActionPriorities = {};
  for (const slug of BANK_SLUGS) {
    const defaults =
      DEFAULT_ACTION_PRIORITIES[slug] ?? [...DEFAULT_ACTION_ORDER];
    const valid = new Set<keyof Profile>(defaults);
    const saved = Array.isArray(source[slug])
      ? (source[slug] as unknown[])
      : [];

    const seen = new Set<keyof Profile>();
    const list: ActionPriorityList = [];

    for (const value of saved) {
      if (typeof value !== "string") continue;
      const field = value as keyof Profile;
      if (!valid.has(field) || seen.has(field)) continue;
      seen.add(field);
      list.push(field);
    }

    for (const field of defaults) {
      if (!seen.has(field)) list.push(field);
    }

    result[slug] = list;
  }

  return result;
}

/** Read the saved overrides, falling back to the code defaults. */
export function loadActionPriorities(): ActionPriorities {
  try {
    if (typeof localStorage === "undefined") {
      return cloneActionPriorities(DEFAULT_ACTION_PRIORITIES);
    }
    const raw = localStorage.getItem(OPTIMIZE_PRIORITIES_KEY);
    if (!raw) return cloneActionPriorities(DEFAULT_ACTION_PRIORITIES);
    return normalizeActionPriorities(JSON.parse(raw));
  } catch {
    return cloneActionPriorities(DEFAULT_ACTION_PRIORITIES);
  }
}

/** Persist the current configuration (normalised first). */
export function saveActionPriorities(priorities: ActionPriorities): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(
      OPTIMIZE_PRIORITIES_KEY,
      JSON.stringify(normalizeActionPriorities(priorities)),
    );
  } catch {
    // Storage can be unavailable (private mode, quota); priorities still work
    // for the current session.
  }
}
