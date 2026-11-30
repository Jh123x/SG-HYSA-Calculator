import type {Profile} from "../types/profile";
import type { RateSnapshot } from "../types/history";
import { ResultInterest } from "../types/interest_result";
import { parseISODate, todayISO, TBD_DATE } from "./dates";
import { InterestFn } from "../types/interest";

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

/** Zero-interest fallback function for banks with no history entries yet. */
const ZERO_INTEREST = (_profile: Profile): ResultInterest =>
  new ResultInterest(0, 0);

/** The resolved "current" state for a bank: its interest function + when it was last updated. */
interface DerivedCurrent {
  interestFn: InterestFn; 
  lastUpdated: string;
}

/**
 * Derive the "current" interest function and last-updated date from a
 * bank's rate history array.
 *
 * Walks backwards through the (chronologically sorted) history to find
 * the latest entry whose effectiveDate is not in the future. This
 * prevents showing rates that haven't taken effect yet.
 *
 * When history is empty or all entries are future-dated, returns a
 * zero-interest fallback.
 *
 * All effectiveDate strings are validated via parseISODate — a malformed
 * date will throw rather than silently produce wrong results.
 */
export function deriveCurrentFromHistory(
  history: RateSnapshot[],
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

/**
 * A displayable rate snapshot for a bank: the currently-effective rate
 * and/or one of its announced future rates.
 */
export interface RateNode {
  /** Unique key, e.g. `ocbc-360-account::current` or `ocbc-360-account::future::2026-12-01`. */
  key: string;
  /** Bank registry slug. */
  slug: string;
  /** Base bank display name (without the current/future suffix). */
  name: string;
  /** Display label, e.g. `OCBC 360 (Current)` or `OCBC 360 (2026/12)`. */
  label: string;
  /** ISO effective date of this snapshot. */
  effectiveDate: string;
  /** True when this node takes effect in the future. */
  isFuture: boolean;
  interestFn: InterestFn;
}

/** Format an ISO date as `YYYY/MM` for future-node labels. */
function formatNodeMonth(isoDate: string): string {
  return `${isoDate.slice(0, 4)}/${isoDate.slice(5, 7)}`;
}

/**
 * Resolve a bank's rate history into current and future display nodes.
 *
 * - The latest snapshot with `effectiveDate <= today` becomes the
 *   `(Current)` node. Its label only gains the suffix when the bank also
 *   has future snapshots, so banks without announced changes keep their
 *   plain name.
 * - Every snapshot with `effectiveDate > today` becomes a separate
 *   `(YYYY/MM)` node so announced changes can be compared before they
 *   take effect.
 * - When no snapshot has taken effect yet, only the future nodes are
 *   returned (there is no known current rate to show).
 * - An empty history keeps the existing zero-interest fallback.
 *
 * `effectiveDate` strings are validated via parseISODate — malformed
 * dates throw rather than silently producing wrong nodes.
 */
export function deriveRateNodes(
  slug: string,
  name: string,
  history: RateSnapshot[],
  today = todayISO(),
): RateNode[] {
  for (const entry of history) {
    parseISODate(entry.effectiveDate);
  }

  if (history.length === 0) {
    return [
      {
        key: `${slug}::current`,
        slug,
        name,
        label: name,
        effectiveDate: today,
        isFuture: false,
        interestFn: ZERO_INTEREST,
      },
    ];
  }

  let currentIndex = -1;
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].effectiveDate <= today) {
      currentIndex = i;
      break;
    }
  }

  const hasFuture = history.some((entry) => entry.effectiveDate > today);
  const nodes: RateNode[] = [];

  if (currentIndex >= 0) {
    const current = history[currentIndex];
    nodes.push({
      key: `${slug}::current`,
      slug,
      name,
      label: hasFuture ? `${name} (Current)` : name,
      effectiveDate: current.effectiveDate,
      isFuture: false,
      interestFn: current.interestFn,
    });
  }

  for (const entry of history) {
    if (entry.effectiveDate <= today) continue;
    nodes.push({
      key: `${slug}::future::${entry.effectiveDate}`,
      slug,
      name,
      label: `${name} (${formatNodeMonth(entry.effectiveDate)})`,
      effectiveDate: entry.effectiveDate,
      isFuture: true,
      interestFn: entry.interestFn,
    });
  }

  return nodes;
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
  history: RateSnapshot[],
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
