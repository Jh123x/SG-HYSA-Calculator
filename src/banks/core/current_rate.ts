import { ResultInterest } from "../../types/interest_result";
import type { InterestFn } from "../../types/interest";
import { parseISODate, todayISO } from "../../logic/dates";
import type { RateSnapshot } from "./rate_snapshot";

/** Zero-interest fallback for accounts with no history entries yet. */
export const ZERO_INTEREST: InterestFn = () => new ResultInterest(0, 0);

/** The resolved "current" state for an account: its interest function + when it was last updated. */
export interface DerivedCurrent {
  interestFn: InterestFn;
  lastUpdated: string;
}

/**
 * Derive the "current" interest function and last-updated date from an
 * account's rate history.
 *
 * Walks backwards through the (chronologically sorted) history to find the
 * latest entry whose effectiveDate is not in the future. This prevents
 * showing rates that haven't taken effect yet.
 *
 * When history is empty or all entries are future-dated, returns a
 * zero-interest fallback.
 *
 * All effectiveDate strings are validated via parseISODate — a malformed
 * date will throw rather than silently produce wrong results.
 */
export function deriveCurrentFromHistory(
  history: readonly RateSnapshot[],
): DerivedCurrent {
  const today = todayISO();

  // Walk backwards to find the latest entry that is not in the future.
  // effectiveDate is validated before comparison so invalid dates surface early.
  for (let i = history.length - 1; i >= 0; i--) {
    const entry = history[i];

    // Validate the date before using it — throws on malformed strings
    parseISODate(entry.effectiveDate);

    if (entry.effectiveDate <= today) {
      return {
        interestFn: entry.interestFn,
        lastUpdated: entry.effectiveDate,
      };
    }
  }

  // Empty history or all entries are future-dated
  return {
    interestFn: ZERO_INTEREST,
    lastUpdated:
      history.length > 0
        ? `Effective ${history[0].effectiveDate}`
        : "Coming soon",
  };
}
