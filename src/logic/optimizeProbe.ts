/**
 * Breakpoint probing for the Optimize page.
 *
 * Every bank rate is (in this codebase) a sum of one-dimensional step
 * functions of the profile fields, plus Savings cutoffs. This module probes
 * an existing `interestFn` on an ascending lattice and records the exact
 * integer values where its yearly interest changes slope/jumps.
 *
 * The generated `src/data/optimizeTables.json` is a cache of what these
 * functions already say. Nothing here is bank-specific: the same probe is
 * used by the generator, by the drift / completeness tests, and as the
 * on-demand fallback if a snapshot is missing from the shipped table.
 */

import { bankRegistry } from "../banks";
import { FIELDS } from "../consts/fields";
import { NewProfile, type Profile } from "../types/profile";
import type { InterestFn } from "../types/interest";

/** One snapshot's probed one-dimensional breakpoints. */
export interface SnapshotTable {
  /** Boolean fields that change the rate when toggled, in `FIELDS` order. */
  booleans: string[];
  /** Numeric fields → ascending integer breakpoints. */
  [field: string]: number[] | string[];
}

/** Serialised shape of `src/data/optimizeTables.json`. */
export interface OptimizeTablesFile {
  bySlug: Record<string, Record<string, SnapshotTable>>;
}

const BANK_SLUGS = bankRegistry.accountSlugs;
const OPTIMIZE_MAX_VALUE = 5_000_000;

/**
 * Round constants appearing in the bank logic (and the values from the task
 * brief). The generator additionally unions every integer literal found in
 * `src/logic/*.ts`, so this list only needs to cover the runtime fallback.
 */
const RUNTIME_ROUND_CONSTANTS: number[] = [
  150, 200, 250, 300, 500, 750, 1000, 1200, 1500, 1600, 1800, 2000, 2500,
  3000, 5000, 10000, 12000, 15000, 20000, 24000, 25000, 30000, 35000, 47000,
  50000, 60000, 75000, 80000, 85000, 95000, 100000, 120000, 125000, 130000,
  150000, 200000,
  250000, 300000, 400000, 500000, 600000, 750000, 800000, 1000000, 1200000,
  1500000, 2000000, 3000000, 5000000,
];

/** Integer literals below this value are always probed. */
const DENSE_LATTICE_MAX = 300;

/**
 * Build the ascending integer lattice used to probe a rate function.
 *
 * - every integer 0..300 (GIRO counts, small card-spend thresholds)
 * - every supplied round constant
 * - a geometric ×1.05 sweep from 100 to 5,000,000
 */
export function buildOptimizeLattice(extraConstants: number[] = []): number[] {
  const values = new Set<number>();

  for (let v = 0; v <= DENSE_LATTICE_MAX; v++) values.add(v);
  for (const v of RUNTIME_ROUND_CONSTANTS) addInteger(values, v);
  for (const v of extraConstants) addInteger(values, v);

  let v = 100;
  while (v < OPTIMIZE_MAX_VALUE) {
    values.add(v);
    const next = Math.ceil(v * 1.05);
    v = next > v ? next : v + 1;
  }
  values.add(OPTIMIZE_MAX_VALUE);

  return [...values].sort((a, b) => a - b);
}

function addInteger(values: Set<number>, value: number): void {
  if (Number.isFinite(value) && Number.isInteger(value) && value >= 0) {
    values.add(value);
  }
}

/**
 * Baselines chosen to expose every branch in this codebase:
 * - zero (age 0) catches unconditional thresholds and sums;
 * - age-savings enables age-gated products with no bonus branch active;
 * - spend-savings activates spend-gated booleans (Trust's NTUC scoop);
 * - rich has every bonus branch active and a large Savings balance, which
 *   activates Savings-gated products (Citi, GXS, Trust, ...).
 */
export const PROBE_BASELINES: Profile[] = [
  NewProfile({}),
  NewProfile({ Age: 30, Savings: 100_000 }),
  NewProfile({ Age: 30, Savings: 100_000, Spending: 500 }),
  NewProfile({ Age: 30, Savings: 100_000, Salary: 1_000 }),
  NewProfile({
    Age: 30,
    Savings: 1_000_000,
    Salary: 10_000,
    Spending: 5_000,
    Investment: 100_000,
    Insurance: 100_000,
    GiroTransactions: 10,
    MonthlyAccIncrease: 5_000,
    LoanInstallment: 10_000,
    OneTimeLoan: 1_000_000,
    PayNowReceived: 10_000,
    FXSpend: 5_000,
    IsNTUCMember: true,
    ReferredCustomer: true,
    IsShopeeVip: true,
  }),
];

const NUMERIC_FIELDS = FIELDS.filter((f) => !f.isBoolean && f.key !== "Age");
const BOOLEAN_FIELDS = FIELDS.filter((f) => f.isBoolean);

const ABS_TOLERANCE = 1e-6;

function almostEqual(a: number, b: number): boolean {
  return Math.abs(a - b) <= ABS_TOLERANCE;
}

/**
 * Find the integer values > 0 where `field` changes the yearly interest.
 *
 * The coarse lattice is a geometric sweep plus every integer literal in the
 * bank code. Two checks per lattice interval (a, b]:
 *  - midpoint deviation from the a→b chord flags an interval that contains a
 *    change (a jump, or a kink strictly inside the interval);
 *  - comparing interior slopes of adjacent linear intervals finds a kink that
 *    falls exactly on a lattice point.
 *
 * Flagged intervals are scanned integer-by-integer with a local slope test, so
 * computed thresholds (e.g. the cumulative 125,000 from 75,000 + 50,000) are
 * tightened to the exact integer even though they are not literals.
 */
function probeFieldBreakpoints(
  interestFn: InterestFn,
  field: keyof Profile,
  baseline: Profile,
  lattice: number[],
): number[] {
  if (lattice.length < 3) return [];

  const cache = new Map<number, number>();
  const yearlyAt = (value: number): number => {
    const cached = cache.get(value);
    if (cached !== undefined) return cached;
    const profile = { ...baseline, [field]: value } as Profile;
    const yearly = interestFn(profile).toYearly();
    cache.set(value, yearly);
    return yearly;
  };

  const found = new Set<number>();
  let previousInteriorSlope: number | null = null;

  for (let i = 1; i < lattice.length; i++) {
    const a = lattice[i - 1];
    const b = lattice[i];
    const fa = yearlyAt(a);
    const fb = yearlyAt(b);
    const chord = (fb - fa) / (b - a);
    const mid = (a + b) / 2;
    const fm = yearlyAt(mid);
    const interiorSlope = (fm - fa) / (mid - a);

    if (!almostEqual(fm, fa + chord * (mid - a))) {
      // Not linear: at least one change inside (a, b]. Scan for the exact
      // integer(s) rather than attributing the change to the lattice point b.
      scanInterval(a, b, yearlyAt, found);
      previousInteriorSlope = null;
      continue;
    }

    // Linear interval: a slope difference from the previous interval is a
    // kink exactly at the shared endpoint a.
    if (
      previousInteriorSlope !== null &&
      Math.abs(interiorSlope - previousInteriorSlope) > SLOPE_TOLERANCE
    ) {
      found.add(a);
    }
    previousInteriorSlope = interiorSlope;
  }

  return [...found].sort((left, right) => left - right);
}

/**
 * Scan the integers in a non-linear interval and record changes using the
 * one-step slope before/after each value. A step into `v` that differs from
 * the previous step is a jump at `v`; otherwise a step out of `v` that differs
 * from the step into `v` (and persists) is a kink at `v`.
 */
function scanInterval(
  a: number,
  b: number,
  yearlyAt: (value: number) => number,
  found: Set<number>,
): void {
  for (let v = a + 1; v <= b; v++) {
    const before = yearlyAt(v - 1) - yearlyAt(v - 2);
    const stepIn = yearlyAt(v) - yearlyAt(v - 1);
    const stepOut = yearlyAt(v + 1) - yearlyAt(v);

    // A jump at v: the step into v differs from both the previous step and
    // the step out of v. (If it equals the step out, the slope changed at
    // v - 1, which was already recorded there.)
    if (!almostEqual(stepIn, before) && !almostEqual(stepIn, stepOut)) {
      found.add(v);
      continue;
    }

    // A kink at v: the step into v matches the previous step, the step out
    // differs, and the new slope persists.
    const nextStep = yearlyAt(v + 2) - yearlyAt(v + 1);
    if (
      almostEqual(stepIn, before) &&
      !almostEqual(stepOut, stepIn) &&
      almostEqual(nextStep, stepOut)
    ) {
      found.add(v);
    }
  }
}

/**
 * Slope tolerance for detecting a change in the yearly-interest function.
 * Floating point noise in adjacent chord slopes is < 1e-11 here; the smallest
 * real rate change is 0.0005 (0.05% p.a.), so 1e-8 is comfortably between.
 */
const SLOPE_TOLERANCE = 1e-8;

/**
 * Probe every numeric field and boolean toggle for one snapshot.
 *
 * Numeric breakpoints are unioned across the probe baselines; booleans are
 * listed when toggling them changes the yearly interest for any baseline.
 */
export function computeSnapshotTable(
  interestFn: InterestFn,
  lattice: number[],
): SnapshotTable {
  const numericBreakpoints = new Map<string, Set<number>>();
  for (const field of NUMERIC_FIELDS) {
    numericBreakpoints.set(field.key, new Set());
  }

  const booleans = new Set<string>();

  for (const baseline of PROBE_BASELINES) {
    for (const field of NUMERIC_FIELDS) {
      const found = probeFieldBreakpoints(
        interestFn,
        field.key,
        baseline,
        lattice,
      );
      const set = numericBreakpoints.get(field.key)!;
      for (const value of found) set.add(value);
    }

    for (const field of BOOLEAN_FIELDS) {
      const off = { ...baseline, [field.key]: false } as Profile;
      const on = { ...baseline, [field.key]: true } as Profile;
      const offYearly = interestFn(off).toYearly();
      const onYearly = interestFn(on).toYearly();
      if (!almostEqual(offYearly, onYearly)) booleans.add(field.key);
    }
  }

  const table: SnapshotTable = {
    booleans: BOOLEAN_FIELDS.filter((f) => booleans.has(f.key)).map(
      (f) => f.key,
    ),
  };

  for (const field of NUMERIC_FIELDS) {
    const values = numericBreakpoints.get(field.key);
    if (values && values.size > 0) {
      table[field.key] = [...values].sort((a, b) => a - b);
    }
  }

  return table;
}

/**
 * Regenerate the full table file in memory.
 *
 * Identical interest functions (several snapshots share one) are probed once.
 * Key order is deterministic: `BANK_SLUGS` order, then history order, then
 * `FIELDS` order inside each snapshot.
 */
export function generateOptimizeTables(
  lattice: number[] = buildOptimizeLattice([]),
): OptimizeTablesFile {
  const bySlug: Record<string, Record<string, SnapshotTable>> = {};
  const probed = new Map<InterestFn, SnapshotTable>();

  for (const slug of BANK_SLUGS) {
    const perSnapshot: Record<string, SnapshotTable> = {};
    for (const snapshot of bankRegistry.requireAccount(slug).history) {
      let table = probed.get(snapshot.interestFn);
      if (!table) {
        table = computeSnapshotTable(snapshot.interestFn, lattice);
        probed.set(snapshot.interestFn, table);
      }
      perSnapshot[snapshot.effectiveDate] = table;
    }
    bySlug[slug] = perSnapshot;
  }

  return { bySlug };
}
