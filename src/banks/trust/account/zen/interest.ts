import { ResultInterest } from "../../../../types/interest_result";
import type { Profile } from "../../../../types/profile";
import { calculate_ir } from "../../../../logic/common";

export const trust_bank_zen_06_2026 = (profile: Profile): ResultInterest => {
  return calculate_ir(profile.Savings, {
    cutoffs: [{ Cutoff: 1_200_000, InterestRatePercent: 0.4 }],
    baseRatePercent: 0.05,
  });
};
