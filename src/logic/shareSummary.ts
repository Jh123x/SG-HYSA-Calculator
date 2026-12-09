/**
 * Computed result attached to a share message.
 *
 * Sharing a bare URL makes the recipient do the work. This helper picks the
 * account the sender would actually see at the top of the calculator (the
 * currently-effective, non-age-gated result with the highest EIR) and captures
 * its yearly interest and rate date, so the share copy can state a concrete
 * result.
 *
 * Pure rate logic only — the Optimize breakpoint tables are not needed for
 * share copy.
 */

import { bankRegistry } from "@/banks";
import { deriveRateNodes } from "./rateNodes";
import { getRateResult } from "./rateResults";
import type { Profile } from "@/types/profile";
import type { ResultProp } from "@/types/props";

export interface ShareSummary {
  /** Account display name, e.g. "UOB One". */
  accountName: string;
  /** Yearly interest at the sender's profile, in SGD. */
  yearlyDollars: number;
  /** Effective interest rate as a percentage, e.g. 3.42. */
  eirPercent: number;
  /** ISO effective date of the rate snapshot the result uses. */
  asOfDate: string;
}

const EPS = 1e-9;

/**
 * Build the summary from a result the caller already computed.
 *
 * Returns `undefined` when the result has no positive yearly interest or EIR,
 * so an empty profile never produces "I'd earn S$0".
 */
export function shareSummaryFromResult(
  result: Pick<ResultProp, "name" | "lastUpdated" | "interest">,
): ShareSummary | undefined {
  const yearly = result.interest.toYearly();
  const eir = result.interest.toYearlyPercent();
  if (!Number.isFinite(yearly) || !Number.isFinite(eir)) return undefined;
  if (yearly <= 0 || eir <= 0) return undefined;

  return {
    accountName: result.name,
    yearlyDollars: yearly,
    eirPercent: eir,
    asOfDate: result.lastUpdated,
  };
}

/**
 * Best shareable account for a profile, or `undefined` when nothing can be
 * stated honestly.
 *
 * Matching the calculator's ranking means future snapshots and age-gated
 * accounts without an age are skipped (their cards show "Set age" rather than
 * a rate). A summary is only returned when both the yearly interest and the
 * EIR are positive, so an empty profile falls back to the generic question.
 */
export function shareSummaryForProfile(
  profile: Profile,
): ShareSummary | undefined {
  let best: ShareSummary | undefined;

  for (const account of bankRegistry.accounts) {
    for (const node of deriveRateNodes(
      account.slug,
      account.name,
      account.history,
    )) {
      const result = getRateResult(node, account, profile);
      if (result.isFuture || result.needsAge) continue;

      const summary = shareSummaryFromResult(result);
      if (summary === undefined) continue;

      if (
        best === undefined ||
        summary.eirPercent > best.eirPercent + EPS ||
        (Math.abs(summary.eirPercent - best.eirPercent) <= EPS &&
          summary.yearlyDollars > best.yearlyDollars + EPS)
      ) {
        best = summary;
      }
    }
  }

  return best;
}
