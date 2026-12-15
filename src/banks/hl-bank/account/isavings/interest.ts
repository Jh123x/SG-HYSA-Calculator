import { calculate_ir } from "@/logic/common";
import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";

/**
 * HL Bank iSavings (effective 1 November 2025).
 *
 * The published total rates are cumulative across four bands:
 *   First S$20,000: 1.00% p.a.
 *   Next S$180,000: 0.68% p.a.
 *   Next S$2,800,000: 1.08% p.a.
 *   Above S$3,000,000: 0.08% p.a.
 */
export const hl_bank_isavings_11_2025 = (profile: Profile): ResultInterest => {
  if (profile.Age < 16) return new ResultInterest(0, profile.Savings);

  return calculate_ir(profile.Savings, {
    cutoffs: [
      { Cutoff: 20_000, InterestRatePercent: 1.0 },
      { Cutoff: 180_000, InterestRatePercent: 0.68 },
      { Cutoff: 2_800_000, InterestRatePercent: 1.08 },
    ],
    baseRatePercent: 0.08,
  });
};
