import { ResultInterest } from "../../../../types/interest_result";
import type {Profile} from "../../../../types/profile";
import { calculate_ir } from "../../../../logic/common";

export const ocbc_interest_07_2025 = (profile: Profile): ResultInterest => {
  const {
    Savings,
    Salary,
    MonthlyAccIncrease,
    Spending,
    Insurance,
    Investment,
  } = profile;

  const interest = [0.05, 0.05]; // [1st 75k, next 25k]
  if (Salary >= 1800) {
    interest[0] += 1.6;
    interest[1] += 3.2;
  }

  if (MonthlyAccIncrease >= 500) {
    interest[0] += 0.6;
    interest[1] += 1.2;
  }

  if (Spending >= 500) {
    interest[0] += 0.5;
    interest[1] += 0.5;
  }

  if (Insurance > 0) {
    interest[0] += 1.2;
    interest[1] += 2.4;
  }

  if (Investment > 0) {
    interest[0] += 1.2;
    interest[1] += 2.4;
  }

  if (Savings >= 250000) {
    interest[0] += 2.2;
    interest[1] += 2.2;
  }

  return calculate_ir(Savings, {
    cutoffs: [
      { Cutoff: 75000, InterestRatePercent: interest[0] },
      { Cutoff: 25000, InterestRatePercent: interest[1] },
    ],
    baseRatePercent: 0.05,
  });
};

export const ocbc_interest_08_2025 = (profile: Profile): ResultInterest => {
  const {
    Savings,
    Salary,
    MonthlyAccIncrease,
    Spending,
    Insurance,
    Investment,
  } = profile;

  const interest = [0.05, 0.05]; // [1st 75k, next 25k]
  if (Salary >= 1800) {
    interest[0] += 1.2;
    interest[1] += 2.4;
  }

  if (MonthlyAccIncrease >= 500) {
    interest[0] += 0.4;
    interest[1] += 0.8;
  }

  if (Spending >= 500) {
    interest[0] += 0.4;
    interest[1] += 0.4;
  }

  // For 12 months.
  if (Insurance > 0) {
    interest[0] += 1.2;
    interest[1] += 2.4;
  }

  // For 12 months.
  if (Investment > 0) {
    interest[0] += 1.2;
    interest[1] += 2.4;
  }

  if (Savings >= 250000) {
    interest[0] += 2;
    interest[1] += 2;
  }

  return calculate_ir(Savings, {
    cutoffs: [
      { Cutoff: 75000, InterestRatePercent: interest[0] },
      { Cutoff: 25000, InterestRatePercent: interest[1] },
    ],
    baseRatePercent: 0.05,
  });
};

export const ocbc_interest_05_2026 = (profile: Profile): ResultInterest => {
  const {
    Savings,
    Salary,
    MonthlyAccIncrease,
    Spending,
    Insurance,
    Investment,
  } = profile;

  const interest = [0.05, 0.05]; // [1st 75k, next 25k]
  if (Salary >= 1800) {
    interest[0] += 1;
    interest[1] += 2;
  }

  if (MonthlyAccIncrease >= 500) {
    interest[0] += 0.4;
    interest[1] += 0.4;
  }

  if (Spending >= 500) {
    interest[0] += 0.25;
    interest[1] += 0.25;
  }

  // For 12 months.
  if (Insurance > 0) {
    interest[0] += 1;
    interest[1] += 2;
  }

  // For 12 months.
  if (Investment > 0) {
    interest[0] += 1;
    interest[1] += 2;
  }

  if (Savings >= 250000) {
    interest[0] += 1.2;
    interest[1] += 1.2;
  }

  return calculate_ir(Savings, {
    cutoffs: [
      { Cutoff: 75000, InterestRatePercent: interest[0] },
      { Cutoff: 25000, InterestRatePercent: interest[1] },
    ],
    baseRatePercent: 0.05,
  });
};

/**
 * OCBC 360 limited-time Save bonus (1 Aug – 31 Dec 2026).
 *
 * The Save category is boosted from a flat +0.40% to +0.50% on the first
 * S$75K and +1.10% on the next S$25K (0.65% EIR), taking the maximum EIR
 * from 4.45% to 4.70% when all six categories are met.
 */
export const ocbc_interest_08_2026 = (profile: Profile): ResultInterest => {
  const {
    Savings,
    Salary,
    MonthlyAccIncrease,
    Spending,
    Insurance,
    Investment,
  } = profile;

  const interest = [0.05, 0.05]; // [1st 75k, next 25k]
  if (Salary >= 1800) {
    interest[0] += 1;
    interest[1] += 2;
  }

  // Limited-time Save bonus (1 Aug – 31 Dec 2026).
  if (MonthlyAccIncrease >= 500) {
    interest[0] += 0.5;
    interest[1] += 1.1;
  }

  if (Spending >= 500) {
    interest[0] += 0.25;
    interest[1] += 0.25;
  }

  // For 12 months.
  if (Insurance > 0) {
    interest[0] += 1;
    interest[1] += 2;
  }

  // For 12 months.
  if (Investment > 0) {
    interest[0] += 1;
    interest[1] += 2;
  }

  if (Savings >= 250000) {
    interest[0] += 1.2;
    interest[1] += 1.2;
  }

  return calculate_ir(Savings, {
    cutoffs: [
      { Cutoff: 75000, InterestRatePercent: interest[0] },
      { Cutoff: 25000, InterestRatePercent: interest[1] },
    ],
    baseRatePercent: 0.05,
  });
};

/**
 * OCBC 360 rates from 1 December 2026.
 *
 * OCBC raised the Salary, Save, Spend and Grow bonuses (Insure and Invest
 * are unchanged), taking the maximum EIR on the first S$100,000 from
 * 4.45% to 5.25% with all five categories met.
 *
 * OCBC's announcement quotes category EIRs (Salary 1.50%, Save 0.85%,
 * Spend 0.35%, Insure/Invest 1.25%, Grow 2.00%). The 75K/25K split here
 * follows the pre-May-2026 structure — Salary 1.20%/2.40% restores the
 * cut made in May, and the other changed categories are flat — which
 * reproduces those EIRs exactly.
 *
 * This also supersedes the limited-time Save promo (1 Aug – 31 Dec 2026):
 * the new standard Save rate of 0.85% is higher than the promo's 0.65% EIR.
 */
export const ocbc_interest_12_2026 = (profile: Profile): ResultInterest => {
  const {
    Savings,
    Salary,
    MonthlyAccIncrease,
    Spending,
    Insurance,
    Investment,
  } = profile;

  const interest = [0.05, 0.05]; // [1st 75k, next 25k]
  if (Salary >= 1800) {
    interest[0] += 1.2;
    interest[1] += 2.4;
  }

  if (MonthlyAccIncrease >= 500) {
    interest[0] += 0.6;
    interest[1] += 1.6;
  }

  if (Spending >= 500) {
    interest[0] += 0.35;
    interest[1] += 0.35;
  }

  // For 12 months.
  if (Insurance > 0) {
    interest[0] += 1;
    interest[1] += 2;
  }

  // For 12 months.
  if (Investment > 0) {
    interest[0] += 1;
    interest[1] += 2;
  }

  if (Savings >= 250000) {
    interest[0] += 2;
    interest[1] += 2;
  }

  return calculate_ir(Savings, {
    cutoffs: [
      { Cutoff: 75000, InterestRatePercent: interest[0] },
      { Cutoff: 25000, InterestRatePercent: interest[1] },
    ],
    baseRatePercent: 0.05,
  });
};
