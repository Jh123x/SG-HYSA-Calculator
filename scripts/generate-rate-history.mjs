#!/usr/bin/env node
/**
 * Generates the citable rate-history downloads from the bank registry.
 *
 * `src/data/rateHistory.ts` derives one row per non-future `RateSnapshot` and
 * serialises the same rows to CSV and JSON. This script only writes those two
 * files, so there is no hand-maintained duplicate dataset to drift.
 *
 * Usage:
 *   node scripts/generate-rate-history.mjs
 *   npm run generate-rate-history
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, withRateHistoryModules } from "./bank-registry.mjs";

await withRateHistoryModules(
  async ({
    buildRateHistoryDataset,
    rateHistoryCsv,
    rateHistoryJson,
  }) => {
    const dataset = buildRateHistoryDataset();
    const outDir = resolve(ROOT, "public", "data");
    mkdirSync(outDir, { recursive: true });

    writeFileSync(
      resolve(outDir, "rate-history.csv"),
      rateHistoryCsv(dataset),
      "utf8",
    );
    writeFileSync(
      resolve(outDir, "rate-history.json"),
      rateHistoryJson(dataset),
      "utf8",
    );

    console.log(
      `rate-history.csv and rate-history.json written (${dataset.snapshotCount} snapshots across ${dataset.accountCount} accounts, data date ${dataset.dataDate})`,
    );
  },
);
