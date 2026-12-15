import { calculate_ir } from "@/logic/common";
import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";

/**
 * Singapura Finance Vivid Savings.
 *
 * Balances up to S$200,000 are tiered: 0.88% on the first S$10,000 and
 * 1.68% on the next S$190,000. Once the balance exceeds S$200,000, the
 * entire balance earns 1.18% instead.
 */
const vividSavingsInterest =
  (firstTierRate: number, nextTierRate: number, entireBalanceRate: number) =>
  (profile: Profile): ResultInterest => {
    const { Savings } = profile;
    if (profile.Age < 18 || Savings < 200) {
      return new ResultInterest(0, profile.Savings);
    }

    if (Savings > 200_000) {
      return calculate_ir(Savings, {
        cutoffs: [],
        baseRatePercent: entireBalanceRate,
      });
    }

    return calculate_ir(Savings, {
      cutoffs: [
        { Cutoff: 10_000, InterestRatePercent: firstTierRate },
      ],
      baseRatePercent: nextTierRate,
    });
  };

/** Rates effective 1 October 2025. */
export const singapura_vivid_10_2025 = vividSavingsInterest(0.6, 1.28, 0.6);

/** Rates effective 1 December 2026. */
export const singapura_vivid_12_2026 = vividSavingsInterest(0.88, 1.68, 1.18);
