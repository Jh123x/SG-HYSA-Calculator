import type {Profile} from "@/types/profile";
import type { RateSnapshot } from "@/banks/core/rate_snapshot";
import { parseISODate, TBD_DATE } from "./dates";

// Re-exported for callers that treat rate-node derivation as part of history.
// Page bundles that only need nodes import `@/logic/rateNodes` directly so the
// chart-only helpers in this module stay out of their initial chunk.
export { deriveRateNodes } from "./rateNodes";
export type { RateNode } from "./rateNodes";

/** A resolved snapshot ready for charting / display */
interface ResolvedHistoryItem {
  /** Parsed date */
  date: Date;
  /** Yearly interest in SGD (e.g. 1234.56) */
  yearlyInterest: number;
  /** EIR as a percentage number (e.g. 2.50 for 2.5%) */
  eir: number;
  /** Human-readable description of the change */
  changeSummary: string;
  /** Optional link to the official rate announcement or source */
  sourceUrl?: string;
}

/**
 * Resolve a bank's rate history into display-ready snapshots.
 *
 * Each RateSnapshot is computed against the profile to produce
 * EIR percentages for charts and changelogs.
 *
 * effectiveDate strings are validated via parseISODate — invalid
 * dates will throw an error.
 *
 * When history is empty, returns a single "Coming soon" placeholder
 * with a zero-date (epoch).
 */
export function resolveHistoryForChart(
  history: readonly RateSnapshot[],
  profile: Profile,
): ResolvedHistoryItem[] {
  if (history.length === 0) {
    return [
      {
        date: TBD_DATE,
        yearlyInterest: 0,
        eir: 0,
        changeSummary: "Coming soon",
      },
    ];
  }
  return history.map((snapshot) => {
    // Validate date — throws on malformed strings
    const date = parseISODate(snapshot.effectiveDate);

    const result = snapshot.interestFn(profile);
    return {
      date,
      yearlyInterest: result.toYearly(),
      eir: Number(result.toYearlyPercent().toFixed(2)),
      changeSummary: snapshot.changeSummary,
      sourceUrl: snapshot.sourceUrl,
    };
  });
}
