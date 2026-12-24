import { calculate_ir } from "@/logic/common";
import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";

const maribankInterest =
  (rate: number) =>
  (profile: Profile): ResultInterest =>
    calculate_ir(profile.Savings, {
      cutoffs: [{ Cutoff: 100_000, InterestRatePercent: rate }],
      baseRatePercent: 0,
    });

const mariInterestRate_05_2025 = 2.28;
export const maribank_interest_05_2025 = maribankInterest(mariInterestRate_05_2025);

const mariInterestRate_06_2025 = 1.88;
export const maribank_interest_06_2025 = maribankInterest(mariInterestRate_06_2025);

export const mariInterestRate_09_2025 = 1.28;
export const maribank_interest_09_2025 = maribankInterest(mariInterestRate_09_2025);

const mariInterestRate_12_2025 = 0.88;
export const maribank_interest_12_2025 = maribankInterest(mariInterestRate_12_2025);

/**
 * Mari Savings Account — from 17 Aug 2026 the base rate (0.88% p.a.) is joined
 * by two bonus tiers, applied to the first S$100,000 (nothing above that):
 *   - Salary Crediting Bonus: +0.20% p.a. when salary ≥ S$500/mo is credited.
 *     Raised to +0.40% p.a. from 1 Jan 2027.
 *   - ShopeeVIP Bonus: +0.40% p.a. for active ShopeeVIP members linked on Shopee.
 * The +1.60% new-user welcome bonus is a 30-day promo and is not modelled.
 * Max standing EIR = 0.88 + 0.20 + 0.40 = 1.48% p.a. (1.68% from 1 Jan 2027).
 */
const maribankInterestFromAug2026 =
  (salaryBonus: number) =>
  (profile: Profile): ResultInterest => {
    let rate = mariInterestRate_12_2025;
    if (profile.Salary >= 500) rate += salaryBonus;
    if (profile.IsShopeeVip) rate += 0.4;

    return calculate_ir(profile.Savings, {
      cutoffs: [{ Cutoff: 100_000, InterestRatePercent: rate }],
      baseRatePercent: 0,
    });
  };

export const maribank_interest_08_2026 = maribankInterestFromAug2026(0.2);

/** Salary crediting bonus rises from +0.20% to +0.40% p.a. from 1 Jan 2027. */
export const maribank_interest_01_2027 = maribankInterestFromAug2026(0.4);
