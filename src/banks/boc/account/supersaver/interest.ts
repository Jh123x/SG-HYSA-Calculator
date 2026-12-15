import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";
import { calculate_ir } from "@/logic/common";

const MINIMUM_SAVINGS = 200;

/**
 * BOC SuperSaver pays cumulative tiers on the first S$100,000 and the base
 * rate above it. Balances below S$200 earn nothing.
 */
const superSaverInterest =
  (tierRates: readonly [number, number, number], baseRate: number) =>
  (profile: Profile): ResultInterest => {
    const { Savings } = profile;
    if (Savings < MINIMUM_SAVINGS) return new ResultInterest(0, Savings);

    return calculate_ir(Savings, {
      cutoffs: [
        { Cutoff: 20_000, InterestRatePercent: tierRates[0] },
        { Cutoff: 40_000, InterestRatePercent: tierRates[1] },
        { Cutoff: 40_000, InterestRatePercent: tierRates[2] },
      ],
      baseRatePercent: baseRate,
    });
  };

/** Rates effective 1 July 2025. */
export const bank_of_china_super_saver_07_2025 = superSaverInterest(
  [1.5, 2.2, 3.6],
  1.2,
);

/** Rates effective 1 August 2025. */
export const bank_of_china_super_saver_08_2025 = superSaverInterest(
  [1, 1.2, 1.6],
  0.8,
);

/** Rates effective 1 November 2025. */
export const bank_of_china_super_saver_11_2025 = superSaverInterest(
  [0.5, 0.8, 1],
  0.5,
);
