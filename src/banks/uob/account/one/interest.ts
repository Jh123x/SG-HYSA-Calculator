import { calculate_ir } from "@/logic/common";
import type { Interest } from "@/types/interest";
import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";

/** Only spending at least S$500 earns a bonus; salary or GIRO pick the tier. */
const SPEND_ONLY: Interest = {
  cutoffs: [{ Cutoff: 75_000, InterestRatePercent: 0.65 }],
  baseRatePercent: 0.05,
};

/** No qualifying criteria — the 0.05% base rate on the whole balance. */
const NO_CRITERIA: Interest = {
  cutoffs: [],
  baseRatePercent: 0.05,
};

/**
 * UOB One pays one of two bonus schedules depending on whether the monthly
 * S$500 card spend is paired with salary credit or three GIRO transactions.
 */
const uobOneInterest =
  (salaryCredit: Interest, giro: Interest) =>
  (profile: Profile): ResultInterest => {
    const { Savings, Spending, GiroTransactions, Salary } = profile;

    if (Spending >= 500 && Salary >= 1600) {
      return calculate_ir(Savings, salaryCredit);
    }
    if (Spending >= 500 && GiroTransactions >= 3) {
      return calculate_ir(Savings, giro);
    }
    if (Spending >= 500) {
      return calculate_ir(Savings, SPEND_ONLY);
    }
    return calculate_ir(Savings, NO_CRITERIA);
  };

export const uob_interest_2024_05 = uobOneInterest(
  {
    cutoffs: [
      { Cutoff: 30_000, InterestRatePercent: 3 },
      { Cutoff: 30_000, InterestRatePercent: 3 },
      { Cutoff: 15_000, InterestRatePercent: 3 },
      { Cutoff: 25_000, InterestRatePercent: 4.5 },
      { Cutoff: 25_000, InterestRatePercent: 4.5 },
      { Cutoff: 25_000, InterestRatePercent: 6 },
    ],
    baseRatePercent: 0.05,
  },
  {
    cutoffs: [
      { Cutoff: 30_000, InterestRatePercent: 2 },
      { Cutoff: 30_000, InterestRatePercent: 2 },
      { Cutoff: 15_000, InterestRatePercent: 2 },
      { Cutoff: 25_000, InterestRatePercent: 3 },
      { Cutoff: 25_000, InterestRatePercent: 3 },
      { Cutoff: 25_000, InterestRatePercent: 0.05 },
    ],
    baseRatePercent: 0.05,
  },
);

export const uob_interest_2025_05 = uobOneInterest(
  {
    cutoffs: [
      { Cutoff: 75_000, InterestRatePercent: 2.3 },
      { Cutoff: 50_000, InterestRatePercent: 3.8 },
      { Cutoff: 25_000, InterestRatePercent: 5.3 },
    ],
    baseRatePercent: 0.05,
  },
  {
    cutoffs: [
      { Cutoff: 75_000, InterestRatePercent: 1.5 },
      { Cutoff: 50_000, InterestRatePercent: 2.5 },
    ],
    baseRatePercent: 0.05,
  },
);

export const uob_interest_2025_09 = uobOneInterest(
  {
    cutoffs: [
      { Cutoff: 75_000, InterestRatePercent: 1.5 },
      { Cutoff: 50_000, InterestRatePercent: 3 },
      { Cutoff: 25_000, InterestRatePercent: 4.5 },
    ],
    baseRatePercent: 0.05,
  },
  {
    cutoffs: [
      { Cutoff: 75_000, InterestRatePercent: 1 },
      { Cutoff: 50_000, InterestRatePercent: 2 },
    ],
    baseRatePercent: 0.05,
  },
);

export const uob_interest_2025_12 = uobOneInterest(
  {
    cutoffs: [
      { Cutoff: 75_000, InterestRatePercent: 1 },
      { Cutoff: 50_000, InterestRatePercent: 2.5 },
      { Cutoff: 25_000, InterestRatePercent: 3.4 },
    ],
    baseRatePercent: 0.05,
  },
  {
    cutoffs: [
      { Cutoff: 75_000, InterestRatePercent: 1 },
      { Cutoff: 50_000, InterestRatePercent: 2 },
    ],
    baseRatePercent: 0.05,
  },
);
