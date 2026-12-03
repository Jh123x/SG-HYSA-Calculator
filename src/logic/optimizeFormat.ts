/**
 * Formatting helpers shared by the Optimize table, mobile cards and current
 * conditions panel. Pure functions only — no React or MUI imports.
 */

import { FIELDS } from "../consts/fields";
import { bankRegistry } from "../banks";
import { isSingleUnitPurchase } from "./optimize";
import type { Profile } from "../types/profile";
import type { ChangedField } from "../types/optimize";

const MONTHLY_FIELDS = new Set<keyof Profile>([
  "Spending",
  "Salary",
  "MonthlyAccIncrease",
  "LoanInstallment",
  "PayNowReceived",
  "FXSpend",
]);

const COUNT_FIELDS = new Set<keyof Profile>(["GiroTransactions"]);
const ANNUAL_FIELDS = new Set<keyof Profile>(["Investment", "Insurance"]);

export function formatMoney(value: number): string {
  return Math.round(value).toLocaleString("en-SG");
}

export function fieldLabel(field: keyof Profile): string {
  return FIELDS.find((f) => f.key === field)?.label ?? String(field);
}

/** Human-readable one-line description of a single field change. */
export function formatChange(change: ChangedField): string {
  if (isSingleUnitPurchase(change)) {
    if (change.field === "Insurance") return "Buy insurance";
    if (change.field === "Investment") return "Buy investment";
    return "Take a loan";
  }
  const label = fieldLabel(change.field);
  if (typeof change.to === "boolean") {
    return `${label} = ${change.to ? "true" : "false"}`;
  }
  const from = Number(change.from);
  const to = Number(change.to);
  const delta = to - from;
  const sign = delta >= 0 ? "+" : "−";
  if (COUNT_FIELDS.has(change.field)) {
    return `${label} ${sign}${Math.abs(delta)}`;
  }
  const suffix = MONTHLY_FIELDS.has(change.field)
    ? "/mo"
    : ANNUAL_FIELDS.has(change.field)
      ? "/yr"
      : "";
  return `${label} ${sign}$${formatMoney(Math.abs(delta))}${suffix}`;
}

/** Direction of a single profile-field change. */
export function changeTrend(change: ChangedField): "up" | "down" | "flat" {
  if (typeof change.to === "boolean") {
    if (change.to === change.from) return "flat";
    return change.to ? "up" : "down";
  }
  const delta = Number(change.to) - Number(change.from);
  return delta > 0 ? "up" : delta < 0 ? "down" : "flat";
}

export function formatDelta(value: number, suffix: string): string {
  const sign = value >= 0 ? "+" : "−";
  return `${sign}${Math.abs(value).toFixed(2)}${suffix}`;
}

export function formatYearly(value: number): string {
  const sign = value >= 0 ? "+" : "−";
  return `${sign}$${formatMoney(Math.abs(value))}/yr`;
}

/** Display names of the rows' source banks, falling back to slugs. */
export function sourceNames(sources: string[]): string[] {
  return sources.map((slug) => bankRegistry.getAccount(slug)?.name ?? slug);
}

/** Compact source note; the full list is available as a tooltip. */
export function sourceLabel(sources: string[]): string {
  const names = sourceNames(sources);
  if (names.length === 0) return "";
  return names.length <= 2
    ? names.join(" / ")
    : `${names[0]} +${names.length - 1}`;
}

/** Human-readable value for a profile field in the current-conditions panel. */
export function formatFieldValue(
  field: keyof Profile,
  value: number | boolean,
): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (COUNT_FIELDS.has(field) || field === "Age") return String(value);

  const amount = `$${formatMoney(value)}`;
  if (MONTHLY_FIELDS.has(field)) return `${amount}/mo`;
  if (ANNUAL_FIELDS.has(field)) return `${amount}/yr`;
  return amount;
}

/** Signed change for a profile field between two steps. Empty for booleans. */
export function formatFieldDelta(
  field: keyof Profile,
  from: number | boolean,
  to: number | boolean,
): string {
  if (typeof from === "boolean" || typeof to === "boolean") return "";
  const delta = to - from;
  if (delta === 0) return "";
  const sign = delta > 0 ? "+" : "−";
  if (COUNT_FIELDS.has(field) || field === "Age") {
    return `${sign}${Math.abs(delta)}`;
  }

  const amount = `${sign}$${formatMoney(Math.abs(delta))}`;
  if (MONTHLY_FIELDS.has(field)) return `${amount}/mo`;
  if (ANNUAL_FIELDS.has(field)) return `${amount}/yr`;
  return amount;
}
