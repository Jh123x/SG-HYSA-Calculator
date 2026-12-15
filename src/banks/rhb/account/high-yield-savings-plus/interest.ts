import { calculate_ir } from "@/logic/common";
import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";

/** [first $50K, next $25K, next $25K, above $100K] */
type TierRates = readonly [number, number, number, number];

const makeHighYieldSavingsPlusInterest =
  (tiers: TierRates) =>
  (profile: Profile): ResultInterest => {
    if (profile.Age < 16) return new ResultInterest(0, profile.Savings);

    const [firstTier, secondTier, thirdTier, aboveTier] = tiers;

    return calculate_ir(profile.Savings, {
      cutoffs: [
        { Cutoff: 50_000, InterestRatePercent: firstTier },
        { Cutoff: 25_000, InterestRatePercent: secondTier },
        { Cutoff: 25_000, InterestRatePercent: thirdTier },
      ],
      baseRatePercent: aboveTier,
    });
  };

/** Rates effective 1 June 2025. */
export const rhb_high_yield_savings_plus_06_2025 =
  makeHighYieldSavingsPlusInterest([1.2, 1.3, 1.4, 1.5]);

/** Rates effective 1 January 2026. */
export const rhb_high_yield_savings_plus_01_2026 =
  makeHighYieldSavingsPlusInterest([0.7, 0.8, 0.9, 1.0]);
