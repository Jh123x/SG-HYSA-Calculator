import { calculate_ir } from "@/logic/common";
import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";

/** [first $100K, next $150K, next $150K, next $100K, above $500K] */
type TierRates = readonly [number, number, number, number, number];

const goSaversInterest =
  (tiers: TierRates) =>
  (profile: Profile): ResultInterest => {
    if (profile.Age < 16) return new ResultInterest(0, profile.Savings);

    const [firstTier, secondTier, thirdTier, fourthTier, aboveTier] = tiers;

    return calculate_ir(profile.Savings, {
      cutoffs: [
        { Cutoff: 100_000, InterestRatePercent: firstTier },
        { Cutoff: 150_000, InterestRatePercent: secondTier },
        { Cutoff: 150_000, InterestRatePercent: thirdTier },
        { Cutoff: 100_000, InterestRatePercent: fourthTier },
      ],
      baseRatePercent: aboveTier,
    });
  };

/** Rates effective 18 August 2026. */
export const singfinance_gosavers_08_2026 = goSaversInterest([
  1.3, 1.3, 1.28, 1.29, 1.3,
]);

/** Rates effective 11 November 2026. */
export const singfinance_gosavers_11_2026 = goSaversInterest([
  1.6, 1.3, 1.28, 1.29, 1.3,
]);
