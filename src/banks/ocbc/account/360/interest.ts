import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";
import { calculate_ir } from "@/logic/common";

/**
 * Per-category bonus rates for one OCBC 360 rate card.
 *
 * Every category adds to the 0.05% base on the first S$75K and the next
 * S$25K, and the balance tier adds a flat boost to both. The shapes match the
 * bank's published categories so a rate change only edits these numbers.
 */
interface Ocbc360Rates {
  salary: readonly [number, number];
  save: readonly [number, number];
  spend: readonly [number, number];
  insurance: readonly [number, number];
  investment: readonly [number, number];
  balance: readonly [number, number];
}

const BASE_RATE = 0.05;

const ocbc360Interest =
  (rates: Ocbc360Rates) =>
  (profile: Profile): ResultInterest => {
    const {
      Savings,
      Salary,
      MonthlyAccIncrease,
      Spending,
      Insurance,
      Investment,
    } = profile;

    const interest = [BASE_RATE, BASE_RATE]; // [1st 75k, next 25k]

    if (Salary >= 1800) {
      interest[0] += rates.salary[0];
      interest[1] += rates.salary[1];
    }
    if (MonthlyAccIncrease >= 500) {
      interest[0] += rates.save[0];
      interest[1] += rates.save[1];
    }
    if (Spending >= 500) {
      interest[0] += rates.spend[0];
      interest[1] += rates.spend[1];
    }
    if (Insurance > 0) {
      interest[0] += rates.insurance[0];
      interest[1] += rates.insurance[1];
    }
    if (Investment > 0) {
      interest[0] += rates.investment[0];
      interest[1] += rates.investment[1];
    }
    if (Savings >= 250_000) {
      interest[0] += rates.balance[0];
      interest[1] += rates.balance[1];
    }

    return calculate_ir(Savings, {
      cutoffs: [
        { Cutoff: 75_000, InterestRatePercent: interest[0] },
        { Cutoff: 25_000, InterestRatePercent: interest[1] },
      ],
      baseRatePercent: BASE_RATE,
    });
  };

export const ocbc_interest_07_2025 = ocbc360Interest({
  salary: [1.6, 3.2],
  save: [0.6, 1.2],
  spend: [0.5, 0.5],
  insurance: [1.2, 2.4],
  investment: [1.2, 2.4],
  balance: [2.2, 2.2],
});

export const ocbc_interest_08_2025 = ocbc360Interest({
  salary: [1.2, 2.4],
  save: [0.4, 0.8],
  spend: [0.4, 0.4],
  insurance: [1.2, 2.4],
  investment: [1.2, 2.4],
  balance: [2, 2],
});

export const ocbc_interest_05_2026 = ocbc360Interest({
  salary: [1, 2],
  save: [0.4, 0.4],
  spend: [0.25, 0.25],
  insurance: [1, 2],
  investment: [1, 2],
  balance: [1.2, 1.2],
});

/**
 * OCBC 360 limited-time Save bonus (1 Aug – 31 Dec 2026).
 *
 * The Save category is boosted from a flat +0.40% to +0.50% on the first
 * S$75K and +1.10% on the next S$25K (0.65% EIR), taking the maximum EIR
 * from 4.45% to 4.70% when all six categories are met.
 */
export const ocbc_interest_08_2026 = ocbc360Interest({
  salary: [1, 2],
  save: [0.5, 1.1],
  spend: [0.25, 0.25],
  insurance: [1, 2],
  investment: [1, 2],
  balance: [1.2, 1.2],
});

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
export const ocbc_interest_12_2026 = ocbc360Interest({
  salary: [1.2, 2.4],
  save: [0.6, 1.6],
  spend: [0.35, 0.35],
  insurance: [1, 2],
  investment: [1, 2],
  balance: [2, 2],
});
