import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bankRegistry } from "@/banks";
import { parseISODate, todayISO } from "@/logic/dates";
import {
  buildRateHistoryDataset,
  RATE_HISTORY_CSV_HEADER,
  rateHistoryCsv,
  rateHistoryJson,
  type RateHistoryRow,
} from "./rateHistory";

const CSV_PATH = "public/data/rate-history.csv";
const JSON_PATH = "public/data/rate-history.json";

const csvText = readFileSync(CSV_PATH, "utf8");
const jsonText = readFileSync(JSON_PATH, "utf8");

const json = JSON.parse(jsonText) as {
  meta: {
    dataDate: string;
    snapshotCount: number;
    accountCount: number;
    excludedFutureSnapshots: number;
  };
  rows: RateHistoryRow[];
};

/**
 * Small RFC 4180 parser. `change_summary` can contain commas, so a plain
 * `split(",")` would silently shift the EIR columns.
 */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

const parsed = parseCsv(csvText);
const header = parsed[0];
const dataRows = parsed.slice(1).filter((row) => row.some((value) => value !== ""));

const column = (name: (typeof RATE_HISTORY_CSV_HEADER)[number]) => {
  const index = header.indexOf(name);
  if (index === -1) throw new Error(`Missing CSV column: ${name}`);
  return index;
};

describe("rate-history downloads", () => {
  it("has one CSV row per non-future registry snapshot", () => {
    const today = todayISO();
    const expected = bankRegistry.accounts.reduce(
      (total, account) =>
        total +
        account.history.filter(
          (snapshot) => snapshot.effectiveDate <= today,
        ).length,
      0,
    );

    expect(dataRows).toHaveLength(expected);
    expect(json.rows).toHaveLength(expected);
    expect(json.meta.snapshotCount).toBe(expected);
  });

  it("uses the declared header and the same number of fields on every row", () => {
    expect(header).toEqual([...RATE_HISTORY_CSV_HEADER]);

    for (const row of dataRows) {
      expect(row).toHaveLength(RATE_HISTORY_CSV_HEADER.length);
    }
  });

  it("writes ISO effective dates", () => {
    const dateIndex = column("effective_date");

    for (const row of dataRows) {
      expect(row[dateIndex]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(() => parseISODate(row[dateIndex])).not.toThrow();
    }
    for (const row of json.rows) {
      expect(row.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("keeps the CSV and JSON rows in agreement", () => {
    const effectiveDate = column("effective_date");
    const bank = column("bank");
    const account = column("account");
    const accountSlug = column("account_slug");
    const accountPath = column("account_path");
    const eirBefore = column("eir_before_percent");
    const eirAfter = column("eir_after_percent");
    const changeSummary = column("change_summary");
    const sourceUrl = column("source_url");
    const sourceType = column("source_type");

    expect(json.rows).toHaveLength(dataRows.length);

    json.rows.forEach((expected, index) => {
      const row = dataRows[index];
      expect(row[effectiveDate]).toBe(expected.effectiveDate);
      expect(row[bank]).toBe(expected.bankName);
      expect(row[account]).toBe(expected.accountName);
      expect(row[accountSlug]).toBe(expected.accountSlug);
      expect(row[accountPath]).toBe(expected.accountPath);
      expect(row[eirBefore] === "" ? null : Number(row[eirBefore])).toBe(
        expected.eirBeforePercent,
      );
      expect(Number(row[eirAfter])).toBe(expected.eirAfterPercent);
      expect(row[changeSummary]).toBe(expected.changeSummary);
      expect(row[sourceUrl]).toBe(expected.sourceUrl);
      expect(row[sourceType]).toBe(expected.sourceType);
    });

    expect(json.meta.dataDate).toBe(
      json.rows[0]?.effectiveDate ?? json.meta.dataDate,
    );
    expect(json.meta.accountCount).toBe(
      new Set(json.rows.map((row) => row.accountSlug)).size,
    );
  });

  it("matches what the build-time generator produces", () => {
    const dataset = buildRateHistoryDataset();

    expect(csvText).toBe(rateHistoryCsv(dataset));
    expect(jsonText).toBe(rateHistoryJson(dataset));
  });

  it("excludes future-dated snapshots", () => {
    const dataset = buildRateHistoryDataset({ today: "2025-06-01" });

    expect(dataset.excludedFutureSnapshots).toBeGreaterThan(0);
    expect(
      dataset.rows.every((row) => row.effectiveDate <= "2025-06-01"),
    ).toBe(true);
    expect(dataset.snapshotCount).toBe(dataset.rows.length);
  });

  it("chains each account's old EIR from its previous included snapshot", () => {
    const dataset = buildRateHistoryDataset();
    const byAccount = new Map<string, RateHistoryRow[]>();

    for (const row of dataset.rows) {
      const rows = byAccount.get(row.accountSlug) ?? [];
      rows.push(row);
      byAccount.set(row.accountSlug, rows);
    }

    for (const rows of byAccount.values()) {
      const chronological = [...rows].sort((a, b) =>
        a.effectiveDate.localeCompare(b.effectiveDate),
      );
      expect(chronological[0].eirBeforePercent).toBeNull();
      for (let index = 1; index < chronological.length; index += 1) {
        expect(chronological[index].eirBeforePercent).toBe(
          chronological[index - 1].eirAfterPercent,
        );
      }
    }
  });

  it("uses hyphens instead of em dashes in the downloads", () => {
    expect(csvText).not.toContain("—");
    expect(jsonText).not.toContain("—");
  });

  it("attributes every row to a bank, account and source", () => {
    for (const row of json.rows) {
      expect(row.bankName.length).toBeGreaterThan(0);
      expect(row.accountName.length).toBeGreaterThan(0);
      expect(row.accountPath.startsWith("/bank/")).toBe(true);
      expect(row.sourceUrl).toMatch(/^https:\/\//);
      expect(row.changeSummary).not.toMatch(/\n/);
      expect(row.eirAfterPercent).toBeGreaterThanOrEqual(0);
    }
  });
});
