import { calculate_ir } from "../../../../logic/common";
import { ResultInterest } from "../../../../types/interest_result";
import type {Profile } from "../../../../types/profile";

const table: Array<Array<number>> = [
  [1.8, 2.1, 2.4],
  [1.9, 2.2, 2.5],
  [2.2, 3.0, 4.1],
];

export const dbs_multiplier_interest = (profile: Profile): ResultInterest => {
  if (profile.Age < 18)
    return calculate_ir(profile.Savings, { cutoffs: [], baseRatePercent: 0 });

  if (profile.Salary <= 0) {
    if (profile.Age <= 29)
      return calculate_ir(profile.Savings, {
        cutoffs: [{ Cutoff: 50000, InterestRatePercent: 1.5 }],
        baseRatePercent: 0.05,
      });
    return calculate_ir(profile.Savings, { cutoffs: [], baseRatePercent: 0.5 });
  }

  const categories = Math.min(get_categories(profile), 3);
  const eligible_txn = get_eligible_txn(profile);
  if (categories < 1 || eligible_txn < 1)
    return calculate_ir(profile.Savings, { cutoffs: [], baseRatePercent: 0.5 });

  const i_r = table[eligible_txn - 1][categories - 1];
  const cut_off = categories === 1 ? 50_000 : 100_000;

  return calculate_ir(profile.Savings, {
    cutoffs: [{ Cutoff: cut_off, InterestRatePercent: i_r }],
    baseRatePercent: 0.05,
  });
};

/**
 * DBS recognises yearly insurance premiums and investment contributions at
 * one twelfth per month, and only for the 12 months after the transaction
 * (the current 12-month cycle). Both profile fields are yearly amounts, so
 * they must not be added to the monthly eligible-transaction total as-is.
 *
 * Investments also need to clear DBS's minimum recurring top-up: an RSP from
 * S$100/month (S$1,200/year here). A one-off lump sum from S$1,000 counts too,
 * but only in the month it is invested, which a monthly model cannot express.
 */
export const DBS_MIN_MONTHLY_INVESTMENT = 100;

/** Monthly investment amount DBS recognises, or 0 when below the minimum. */
const eligible_investment = (profile: Profile): number => {
  const monthly = profile.Investment / 12;
  return monthly >= DBS_MIN_MONTHLY_INVESTMENT ? monthly : 0;
};

const get_eligible_txn = (profile: Profile): number => {
  const total =
    profile.Salary +
    profile.LoanInstallment +
    profile.Spending +
    profile.Insurance / 12 +
    eligible_investment(profile);

  if (total < 500) return 0;
  if (total >= 500 && total < 15_000) return 1;
  if (total >= 15_000 && total < 30_000) return 2;
  return 3;
};

const get_categories = (profile: Profile): number => {
  return [
    profile.Insurance > 0,
    profile.Spending > 0,
    eligible_investment(profile) > 0,
    profile.LoanInstallment > 0,
  ]

    .map((b: boolean) => (b ? 1 : 0))
    .reduce((a: number, b: number) => a + b, 0);
};
