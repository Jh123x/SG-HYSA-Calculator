import type { RateSnapshot } from "@/banks/core/rate_snapshot";
import { ZERO_INTEREST } from "@/banks/core/current_rate";
import { parseISODate, todayISO } from "./dates";
import type { InterestFn } from "@/types/interest";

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
 *
 * Kept in its own module (apart from `history.ts`) so pages that only need
 * current/future nodes never pull the chart-heavy history helpers into their
 * initial chunk.
 */
export function deriveRateNodes(
  slug: string,
  name: string,
  history: readonly RateSnapshot[],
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
