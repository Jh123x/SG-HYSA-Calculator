import { ResultInterest } from "../../../../types/interest_result";
import type { Profile } from "../../../../types/profile";
import { calculate_ir } from "../../../../logic/common";

const table_1st_50k = [0, 0.3, 1, 2.75];
const table_nxt_25k = [0, 1, 1.5, 3.75];

export const maybank_save_up_10_2025 = (profile: Profile): ResultInterest => {
  var count = 0;

  // GIRO / Salary
  if (
    (profile.GiroTransactions >= 1 && profile.Spending >= 300) ||
    profile.Salary >= 2000
  )
    count += 1;

  // Car Spend
  if (profile.Spending >= 500) count += 1;

  // Invest
  if (profile.Investment >= 25000) count += 1;

  // Insurance
  if (profile.Insurance >= 5000) count += 1;

  // Loans
  if (profile.LoanInstallment >= 10_000) count += 1;

  if (count > 3) count = 3;

  return calculate_ir(profile.Savings, {
    cutoffs: [
      {
        Cutoff: 3000,
        InterestRatePercent: 0.05 + table_1st_50k[count],
      },
      {
        Cutoff: 47_000,
        InterestRatePercent: 0.25 + table_1st_50k[count],
      },
      {
        Cutoff: 25_000,
        InterestRatePercent: 0.25 + table_nxt_25k[count],
      },
    ],
    baseRatePercent: 0.25,
  });
};

/**
 * Maybank SaveUp Account (effective 11 June 2026)
 *
 * No more category-based bonus system. Flat tiered rates:
 *   First S$3,000:    0.1875% p.a.
 *   Next S$47,000:     0.25% p.a.
 *   Above S$50,000:    0.3125% p.a.
 */
export const maybank_save_up_06_2026 = (profile: Profile): ResultInterest => {
  return calculate_ir(profile.Savings, {
    cutoffs: [
      { Cutoff: 3000, InterestRatePercent: 0.1875 },
      { Cutoff: 47_000, InterestRatePercent: 0.25 },
    ],
    baseRatePercent: 0.3125,
  });
};
