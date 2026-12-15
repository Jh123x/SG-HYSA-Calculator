import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";
import { calculate_ir } from "@/logic/common";

const BASE_RATE = 0.05;

type BonusField = "Salary" | "Spending" | "Insurance" | "Investment";

interface BonusRule {
  field: BonusField;
  atLeast: number;
  bonus: number;
}

/**
 * Standard Chartered Bonus$aver pays the base rate plus each bonus whose
 * threshold the profile meets, on the first S$100,000 only.
 */
const bonusSaverInterest =
  (rules: readonly BonusRule[]) =>
  (profile: Profile): ResultInterest => {
    const interest =
      BASE_RATE +
      rules.reduce(
        (sum, rule) =>
          profile[rule.field] >= rule.atLeast ? sum + rule.bonus : sum,
        0,
      );

    return calculate_ir(profile.Savings, {
      cutoffs: [{ Cutoff: 100_000, InterestRatePercent: interest }],
      baseRatePercent: BASE_RATE,
    });
  };

export const stand_chart_interest_06_2025 = bonusSaverInterest([
  { field: "Salary", atLeast: 3000, bonus: 1.5 },
  { field: "Spending", atLeast: 1000, bonus: 1.5 },
  { field: "Insurance", atLeast: 12_000, bonus: 2.5 },
  { field: "Investment", atLeast: 20_000, bonus: 2.5 },
]);

export const stand_chart_interest_06_2026 = bonusSaverInterest([
  { field: "Salary", atLeast: 3000, bonus: 0.9 },
  { field: "Spending", atLeast: 1000, bonus: 0.9 },
  { field: "Insurance", atLeast: 24_000, bonus: 2.5 },
  { field: "Investment", atLeast: 30_000, bonus: 1.5 },
]);

export const stand_chart_interest_before_06_25 = bonusSaverInterest([
  { field: "Salary", atLeast: 3000, bonus: 1 },
  { field: "Spending", atLeast: 1000, bonus: 1 },
  { field: "Insurance", atLeast: 12_000, bonus: 2 },
  { field: "Investment", atLeast: 30_000, bonus: 2 },
]);
