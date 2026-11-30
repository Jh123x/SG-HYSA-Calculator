import type { RateSnapshot } from "../types/history";
import { ResultInterest } from "../types/interest_result";
import type {Profile} from "../types/profile";
import { calculate_ir } from "./common";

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
    interest[0] += 0.85;
    interest[1] += 0.85;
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

export const ocbcHistory: RateSnapshot[] = [
  {
    effectiveDate: "2025-07-01",
    interestFn: ocbc_interest_07_2025,
    changeSummary: "Bonus rates (1st $75K / next $25K):\nSalary: +1.6% / +3.2%\nSave: +0.6% / +1.2%\nSpend: +0.5% (both tiers)\nInsurance: +1.2% / +2.4%\nInvestment: +1.2% / +2.4%\n$250K balance: +2.2% (both tiers)",
    sourceUrl: "https://milelion.com/2025/03/23/ocbc-360-account-cutting-interest-rates-from-may-2025/",
  },
  {
    effectiveDate: "2025-08-01",
    interestFn: ocbc_interest_08_2025,
    changeSummary: "Bonus rates lowered (1st $75K / next $25K):\nSalary: +1.2% / +2.4%\nSave: +0.4% / +0.8%\nSpend: +0.4% (both tiers)\nInsurance: +1.2% / +2.4% (unchanged)\nInvestment: +1.2% / +2.4% (unchanged)\n$250K balance: +2.0% (both tiers)",
    sourceUrl: "https://milelion.com/2025/06/28/ocbc-360-account-cuts-interest-rates-again-from-august-2025/",
  },
  {
    effectiveDate: "2026-05-01",
    interestFn: ocbc_interest_05_2026,
    changeSummary: "Bonus rates lowered (1st $75K / next $25K):\nSalary: +1.0% / +2.0%\nSave: +0.4% (both tiers)\nSpend: +0.25% (both tiers)\nInsurance: +1.0% / +2.0%\nInvestment: +1.0% / +2.0%\n$250K balance: +1.2% (both tiers)",
    sourceUrl: "https://milelion.com/2026/04/01/ocbc-360-account-cuts-interest-rates-from-may-2026/",
  },
  {
    effectiveDate: "2026-08-01",
    interestFn: ocbc_interest_08_2026,
    changeSummary:
      "Limited-time Save bonus (1 Aug – 31 Dec 2026):\nSave: +0.40% flat → +0.50% first $75K / +1.10% next $25K (0.65% EIR).\nMax EIR: 4.45% → 4.70% with all six categories.",
    sourceUrl:
      "https://www.ocbc.com/personal-banking/deposits/360-savings-account",
  },
  {
    effectiveDate: "2026-12-01",
    interestFn: ocbc_interest_12_2026,
    changeSummary:
      "Rates raised (1st $75K / next $25K):\nSalary: +1.20% / +2.40%\nSave: +0.85% (both tiers)\nSpend: +0.35% (both tiers)\nInsure: +1.00% / +2.00% (unchanged)\nInvestment: +1.00% / +2.00% (unchanged)\n$250K balance: +2.00% (both tiers)\nMax EIR: 4.45% standard (4.70% with promo) → 5.25%.\nLimited-time Save promo superseded.",
    sourceUrl:
      "https://www.channelnewsasia.com/singapore/ocbc-raise-interest-rates-savings-360-account-dec-1-6592086",
  },
];
