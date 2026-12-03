import { ResultInterest } from "../../../../types/interest_result";
import type {Profile} from "../../../../types/profile";
import { calculate_ir } from "../../../../logic/common";

const chocoFinanceInterest =
  (
    cutoffs: { Cutoff: number; InterestRatePercent: number }[],
    baseRatePercent = 0,
  ) =>
  (profile: Profile): ResultInterest =>
    calculate_ir(profile.Savings, {
      cutoffs,
      baseRatePercent,
    });

export const choco_finance_05_2025 = chocoFinanceInterest([
  { Cutoff: 20000, InterestRatePercent: 3.3 },
  { Cutoff: 30000, InterestRatePercent: 3 },
]);

export const choco_finance_06_2025 = chocoFinanceInterest([
  { Cutoff: 20000, InterestRatePercent: 3 },
  { Cutoff: 30000, InterestRatePercent: 2.7 },
]);

export const choco_finance_10_2025 = chocoFinanceInterest([
  { Cutoff: 20000, InterestRatePercent: 2.5 },
  { Cutoff: 30000, InterestRatePercent: 2.2 },
]);

export const choco_finance_12_2025 = chocoFinanceInterest([
  { Cutoff: 20000, InterestRatePercent: 2 },
  { Cutoff: 30000, InterestRatePercent: 1.8 },
]);

export const choco_finance_06_2026 = chocoFinanceInterest([
  { Cutoff: 20000, InterestRatePercent: 2 },
  { Cutoff: 80000, InterestRatePercent: 1.8 },
]);

/**
 * Chocolate only guarantees its return via the Top-Up Programme on the first
 * S$150,000. Anything above that is un-topped-up investment exposure, so this
 * calculator treats it as 0% rather than projecting the "up to 1.9%" rate.
 */
export const choco_finance_11_2026 = chocoFinanceInterest([
  { Cutoff: 20000, InterestRatePercent: 2.2 },
  { Cutoff: 130000, InterestRatePercent: 1.9 },
]);
