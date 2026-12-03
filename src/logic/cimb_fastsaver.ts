import type { RateSnapshot } from "../types/history";
import { calculate_ir } from "./common";
import { ResultInterest } from "../types/interest_result";
import type { Profile } from "../types/profile";

/** Additional salary/card bonuses apply only to the first S$25,000. */
const bonusCap = 25_000;

/**
 * CIMB FastSaver Account — prevailing rates effective 20 October 2025.
 *
 * Cumulative balance tiers (each band earns its own rate):
 *   - First S$25,000:  0.50% p.a.
 *   - Next S$25,000:   1.08% p.a.
 *   - Next S$25,000:   1.58% p.a.
 *   - Above S$75,000:  0.50% p.a.
 *
 * Two standing add-ons stack on the first S$25,000:
 *   - Salary crediting (or a S$1,000 monthly GIRO standing instruction):
 *     +0.50% p.a. The profile only tracks credited salary, so the GIRO
 *     alternative cannot be detected.
 *   - S$800+ eligible spend on a CIMB Visa Signature card: +1.00% p.a.
 *
 * Max standing rate on the first S$25,000 = 0.50 + 0.50 + 1.00 = 2.00% p.a.
 * CIMB advertises up to 3.30% p.a. because it also includes a time-limited
 * fresh-funds bonus (up to 1.30% p.a. for a S$10,000 incremental top-up),
 * which is an incremental-balance promotion and is not modelled here.
 */
export const cimb_fastsaver_interest_10_2025 = (
  profile: Profile,
): ResultInterest => {
  const result = calculate_ir(profile.Savings, {
    cutoffs: [
      { Cutoff: 25_000, InterestRatePercent: 0.5 },
      { Cutoff: 25_000, InterestRatePercent: 1.08 },
      { Cutoff: 25_000, InterestRatePercent: 1.58 },
    ],
    baseRatePercent: 0.5,
  });

  let bonusRate = 0;
  if (profile.Salary >= 1_000) bonusRate += 0.5;
  if (profile.Spending >= 800) bonusRate += 1;

  if (bonusRate > 0) {
    result.addInterest((Math.min(profile.Savings, bonusCap) * bonusRate) / 100);
  }

  return result;
};

export const cimbFastSaverHistory: RateSnapshot[] = [
  {
    effectiveDate: "2025-10-20",
    interestFn: cimb_fastsaver_interest_10_2025,
    sourceUrl:
      "https://www.cimb.com.sg/en/personal/banking-with-us/accounts/savings-accounts/cimb-fastsaver-account.html",
    changeSummary:
      "Prevailing: 0.50% (first $25K), 1.08% (next $25K), 1.58% (next $25K), 0.50% (above $75K).\n+0.50% salary ≥S$1,000 (GIRO alternative not modelled) and +1.00% on CIMB Visa Signature spend ≥S$800, both on the first $25K.\nMax 2.00% p.a. standing (3.30% headline includes a time-limited fresh-funds bonus).",
  },
];
