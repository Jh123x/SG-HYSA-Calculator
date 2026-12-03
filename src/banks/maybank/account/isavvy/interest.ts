import { ResultInterest } from "../../../../types/interest_result";
import type { Profile } from "../../../../types/profile";
import { calculate_ir } from "../../../../logic/common";

/**
 * Maybank iSAVvy Savings Account (effective 11 June 2026)
 *
 * Flat tiered rates — entire daily balance earns the rate of its tier:
 *   Below S$5,000:             0.1875% p.a.
 *   S$5,000 to below S$50,000: 0.30% p.a.
 *   S$50,000 and above:        0.38% p.a.
 *
 * Rates are NOT additive (not cumulative tiered).
 */
export const maybank_isavvy_06_2026 = (profile: Profile): ResultInterest => {
  const s = profile.Savings;
  let rate: number;

  if (s < 5_000) {
    rate = 0.1875;
  } else if (s < 50_000) {
    rate = 0.30;
  } else {
    rate = 0.38;
  }

  return calculate_ir(s, {
    cutoffs: [],
    baseRatePercent: rate,
  });
};
