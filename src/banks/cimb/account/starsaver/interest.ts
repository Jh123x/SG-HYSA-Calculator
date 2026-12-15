import { calculate_ir } from "@/logic/common";
import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";

/**
 * CIMB StarSaver (Savings) Account (effective 20 October 2025).
 *
 * Prevailing rates are cumulative across five bands:
 *   First S$100,000: 0.50% p.a.
 *   Next S$150,000: 1.08% p.a.
 *   Next S$750,000: 1.58% p.a.
 *   Next S$4,000,000: 0.80% p.a.
 *   Above S$5,000,000: 0.50% p.a.
 *
 * Daily interest is paid on the entire daily balance only when that balance
 * is at least S$1,000. Time-limited fresh-funds bonuses are not modelled.
 */
export const cimb_starsaver_10_2025 = (profile: Profile): ResultInterest => {
  if (profile.Age < 16 || profile.Savings < 1_000) {
    return new ResultInterest(0, profile.Savings);
  }

  return calculate_ir(profile.Savings, {
    cutoffs: [
      { Cutoff: 100_000, InterestRatePercent: 0.5 },
      { Cutoff: 150_000, InterestRatePercent: 1.08 },
      { Cutoff: 750_000, InterestRatePercent: 1.58 },
      { Cutoff: 4_000_000, InterestRatePercent: 0.8 },
    ],
    baseRatePercent: 0.5,
  });
};
