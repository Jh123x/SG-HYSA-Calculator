/**
 * Generate `src/data/optimizeTables.json` from the existing bank interest
 * functions.
 *
 * The lattice is deliberately independent of any hand-authored per-bank
 * threshold table: it is a geometric sweep plus every integer literal that
 * actually appears in `src/logic` and `src/banks`. Probing then records where each
 * function changes, and the exact integer is tightened by the shared probe in
 * `src/logic/optimizeProbe.ts`.
 *
 * Usage: `npm run generate-optimize-tables`
 */

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  buildOptimizeLattice,
  generateOptimizeTables,
  type OptimizeTablesFile,
} from "../src/logic/optimizeProbe";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const LOGIC_DIR = resolve(ROOT, "src", "logic");
const BANKS_DIR = resolve(ROOT, "src", "banks");
const SOURCE_DIRS = [LOGIC_DIR, BANKS_DIR];
const OUTPUT_PATH = resolve(ROOT, "src", "data", "optimizeTables.json");

/**
 * Every non-negative integer literal appearing in the bank logic.
 *
 * A text-level scan is intentional: it is exhaustive for this codebase (all
 * thresholds are numeric literals), cheap, and does not depend on the
 * TypeScript compiler API. Comments and strings may add extra values, which
 * only makes the lattice denser — never less complete.
 */
export function collectLiteralConstants(
  sourceDirs: readonly string[] = SOURCE_DIRS,
): number[] {
  const values = new Set<number>();

  for (const file of sourceDirs.flatMap(readSourceFiles)) {
    const source = readFileSync(file, "utf8");
    const numberPattern = /\b\d[\d_]*\b/g;
    let match: RegExpExecArray | null;
    while ((match = numberPattern.exec(source)) !== null) {
      const value = Number(match[0].replace(/_/g, ""));
      if (Number.isFinite(value) && Number.isInteger(value) && value >= 0) {
        values.add(value);
      }
    }
  }

  return [...values].sort((a, b) => a - b);
}

/** Every non-test TypeScript source file under the given directories. */
function readSourceFiles(dir: string): string[] {
  const files: string[] = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...readSourceFiles(path));
    } else if (
      entry.isFile() &&
      entry.name.endsWith(".ts") &&
      !entry.name.endsWith(".test.ts") &&
      !entry.name.endsWith(".d.ts")
    ) {
      files.push(path);
    }
  }

  return files;
}

/** Regenerate the table object in memory (used by the drift test too). */
export function generateTablesInMemory(): OptimizeTablesFile {
  const literals = collectLiteralConstants();
  const lattice = buildOptimizeLattice(literals);
  return generateOptimizeTables(lattice);
}

/** Stable serialisation — must stay byte-identical across runs. */
export function serializeTables(tables: OptimizeTablesFile): string {
  return `${JSON.stringify(tables, null, 2)}\n`;
}

export function main(): void {
  const started = Date.now();
  const tables = generateTablesInMemory();
  writeFileSync(OUTPUT_PATH, serializeTables(tables), "utf8");

  const snapshots = Object.values(tables.bySlug).reduce(
    (total, entries) => total + Object.keys(entries).length,
    0,
  );
  console.log(
    `optimizeTables.json written: ${Object.keys(tables.bySlug).length} products, ${snapshots} snapshots (${Date.now() - started}ms)`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
