/**
 * Citable rate-history dataset.
 *
 * One row per dated `RateSnapshot` across every account in the bank registry,
 * with the EIR before and after the change for a fixed reference profile. The
 * page and the build-time CSV/JSON generator both use this module, so the
 * table, the downloads and the tests cannot drift apart.
 */

import { bankRegistry } from "@/banks";
import type { BankRegistry } from "@/banks/core/registry";
import { todayISO } from "@/logic/dates";
import {
  DATA_CSV_PATH,
  DATA_JSON_PATH,
  DATA_PATH,
  DATA_LICENSE_URL,
  SITE_URL,
} from "@/seo/site";
import { NewProfile, type Profile } from "@/types/profile";

/**
 * Illustrative profile every historical EIR is calculated for. It matches the
 * S$50,000 comparison used on the guide and in account metadata: salary
 * credited, modest card spending and three GIRO transactions, but no
 * investment, insurance or loan products.
 */
export const RATE_HISTORY_REFERENCE_PROFILE: Profile = NewProfile({
  Savings: 50_000,
  Age: 30,
  Salary: 5_000,
  Spending: 1_000,
  GiroTransactions: 3,
});

export const RATE_HISTORY_REFERENCE_PROFILE_LABEL =
  "S$50,000 balance, age 30, S$5,000 monthly salary credited, S$1,000 monthly card spend and 3 GIRO transactions a month; no investment, insurance, loan or other bonus categories.";

export const RATE_HISTORY_EIR_DEFINITION =
  "EIR is the yearly interest returned by that snapshot's interest function divided by the S$50,000 reference balance, as a percentage. It includes tiering and the bonus criteria the reference profile meets. It is not the advertised headline rate.";

export const RATE_HISTORY_CITE_WORDING =
  "compiled from publicly available bank rate notices; verify current rates with the issuing bank";

/**
 * The CC BY 4.0 licence covers this compilation only. Bank names, marks,
 * product terms and the underlying bank data stay with their owners.
 */
export const RATE_HISTORY_LICENSE =
  "The table, CSV and JSON are a compilation by the SG HYSA Calculator, licensed under CC BY 4.0. The licence covers this compilation only: it does not cover bank names, marks or product terms, or the underlying bank data.";

export interface RateHistoryRow {
  /** ISO date the rate snapshot takes effect. */
  effectiveDate: string;
  bankName: string;
  accountName: string;
  accountSlug: string;
  /** Canonical account page, e.g. `/bank/ocbc/360-account`. */
  accountPath: string;
  /** EIR before this snapshot, or null when it is the account's first row. */
  eirBeforePercent: number | null;
  eirAfterPercent: number;
  /** Compiled diff from the previous snapshot, never a verbatim bank table. */
  changeSummary: string;
  sourceUrl: string;
  /** Whether the link is a rate notice or the account's own product page. */
  sourceType: "listed-source" | "account-page";
}

export interface RateHistoryDataset {
  /** Newest effective date included in the dataset (ISO `YYYY-MM-DD`). */
  dataDate: string;
  firstEffectiveDate: string | null;
  rows: RateHistoryRow[];
  snapshotCount: number;
  accountCount: number;
  excludedFutureSnapshots: number;
}

export const RATE_HISTORY_CSV_HEADER = [
  "effective_date",
  "bank",
  "account",
  "account_slug",
  "account_path",
  "eir_before_percent",
  "eir_after_percent",
  "change_summary",
  "source_url",
  "source_type",
] as const;

const roundEir = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  const rounded = Number(value.toFixed(2));
  return Object.is(rounded, -0) ? 0 : rounded;
};

const singleLine = (value: string): string =>
  value
    .replace(/\s*\r?\n\s*/g, " ")
    .replace(/—/g, "-")
    .trim();

/**
 * Build the dataset from the registry's history classes.
 *
 * Future-dated snapshots are excluded: only entries effective on or before
 * `today` are included, so a pre-announced change cannot appear as a rate the
 * account already pays. `oldEir` is the previous included snapshot's EIR, so
 * an account whose first tracked change is still in the future simply has no
 * rows yet.
 */
export function buildRateHistoryDataset({
  registry = bankRegistry,
  today = todayISO(),
}: {
  registry?: BankRegistry;
  today?: string;
} = {}): RateHistoryDataset {
  const rows: Array<RateHistoryRow & { sortOrder: number }> = [];
  let excludedFutureSnapshots = 0;
  let sortOrder = 0;

  for (const institution of registry.institutions) {
    for (const account of institution.accounts) {
      const included = account.history.filter(
        (snapshot) => snapshot.effectiveDate <= today,
      );
      excludedFutureSnapshots += account.history.length - included.length;

      const accountPath = registry.getAccountPath(account.slug) ?? account.url;
      let previousEir: number | null = null;

      for (const snapshot of included) {
        const eirAfterPercent = roundEir(
          snapshot.interestFn(RATE_HISTORY_REFERENCE_PROFILE)
            .toYearlyPercent(),
        );

        rows.push({
          effectiveDate: snapshot.effectiveDate,
          bankName: institution.name,
          accountName: account.name,
          accountSlug: account.slug,
          accountPath,
          eirBeforePercent: previousEir,
          eirAfterPercent,
          changeSummary: singleLine(snapshot.changeSummary),
          sourceUrl: snapshot.sourceUrl ?? account.url,
          sourceType: snapshot.sourceUrl ? "listed-source" : "account-page",
          sortOrder,
        });

        previousEir = eirAfterPercent;
        sortOrder += 1;
      }
    }
  }

  // Newest first is the citation-friendly order; registry order breaks ties
  // and keeps the output stable for the same data.
  rows.sort(
    (a, b) =>
      b.effectiveDate.localeCompare(a.effectiveDate) ||
      a.sortOrder - b.sortOrder,
  );

  const cleanRows: RateHistoryRow[] = rows.map(
    ({ sortOrder: _sortOrder, ...row }) => row,
  );
  const dataDate = cleanRows[0]?.effectiveDate ?? today;

  return {
    dataDate,
    firstEffectiveDate:
      cleanRows[cleanRows.length - 1]?.effectiveDate ?? null,
    rows: cleanRows,
    snapshotCount: cleanRows.length,
    accountCount: new Set(cleanRows.map((row) => row.accountSlug)).size,
    excludedFutureSnapshots,
  };
}

const csvField = (value: string): string =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

/** Values for one CSV row, in {@link RATE_HISTORY_CSV_HEADER} order. */
export function rateHistoryCsvRow(row: RateHistoryRow): string[] {
  return [
    row.effectiveDate,
    row.bankName,
    row.accountName,
    row.accountSlug,
    row.accountPath,
    row.eirBeforePercent === null
      ? ""
      : row.eirBeforePercent.toFixed(2),
    row.eirAfterPercent.toFixed(2),
    row.changeSummary,
    row.sourceUrl,
    row.sourceType,
  ];
}

/** Deterministic CSV, compatible with spreadsheet tools and `csv` parsers. */
export function rateHistoryCsv(dataset: RateHistoryDataset): string {
  const lines = [
    RATE_HISTORY_CSV_HEADER.join(","),
    ...dataset.rows.map((row) => rateHistoryCsvRow(row).map(csvField).join(",")),
  ];
  return `${lines.join("\n")}\n`;
}

/** Deterministic JSON mirror of the CSV rows plus citation metadata. */
export function rateHistoryJson(dataset: RateHistoryDataset): string {
  const payload = {
    meta: {
      title: "Singapore savings account rate history",
      sourceUrl: `${SITE_URL}${DATA_PATH}`,
      dataDate: dataset.dataDate,
      firstEffectiveDate: dataset.firstEffectiveDate,
      snapshotCount: dataset.snapshotCount,
      accountCount: dataset.accountCount,
      excludedFutureSnapshots: dataset.excludedFutureSnapshots,
      referenceProfile: { ...RATE_HISTORY_REFERENCE_PROFILE },
      referenceProfileLabel: RATE_HISTORY_REFERENCE_PROFILE_LABEL,
      eirDefinition: RATE_HISTORY_EIR_DEFINITION,
      citationWording: RATE_HISTORY_CITE_WORDING,
      license: RATE_HISTORY_LICENSE,
      licenseUrl: DATA_LICENSE_URL,
      csvUrl: `${SITE_URL}${DATA_CSV_PATH}`,
      jsonUrl: `${SITE_URL}${DATA_JSON_PATH}`,
    },
    rows: dataset.rows,
  };

  return `${JSON.stringify(payload, null, 2)}\n`;
}
