import { calculate_ir } from "../../../../logic/common";
import { ResultInterest } from "../../../../types/interest_result";
import type { Profile } from "../../../../types/profile";

const baseInterestPercent = 0.01;
const boostedInterestCap = 100_000;
const everydayPlusTopUpCap = 360_000;

/**
 * HSBC Everyday Global Account — Everyday+ Rewards (from 1 November 2025).
 *
 * Prevailing rate 0.05% p.a. on the entire balance, plus 1.00% p.a. bonus
 * interest on the month's Top-up Amount (the increase in Deposits ADB due to
 * Fresh Funds versus the previous calendar month). Bonus interest is capped
 * at S$300 per calendar month, which at 1% p.a. corresponds to a S$360,000
 * top-up.
 *
 * The Everyday+ eligibility criteria (a S$2,000 deposit, or S$5,000 for
 * Premier, plus 5 Eligible Transactions a month) are assumed whenever Account
 * Increment is set — the profile has no card-transaction counter.
 */
export const hsbc_ega_11_2025 = (profile: Profile): ResultInterest => {
  const result = calculate_ir(profile.Savings, {
    cutoffs: [],
    baseRatePercent: 0.05,
  });

  const topUp = Math.max(
    0,
    Math.min(profile.MonthlyAccIncrease, everydayPlusTopUpCap),
  );
  result.addInterest(topUp * 0.01);

  return result;
};

/**
 * HSBC Everyday Global Account — HSBC Rewards+ (from 1 Nov 2026).
 *
 * The prevailing 0.01% p.a. applies to the entire SGD balance. Rewards+
 * stacks these bonuses on the first S$100,000 of SGD average daily balance:
 *   - Salary:       +1.50% p.a. with >= S$5,000 credited via GIRO ("SALA")
 *   - Transactions: +0.25% p.a. with >= S$1,000 of eligible card/PayNow/bill spend
 *   - Investments:  +1.50% p.a. with >= S$50,000 invested in eligible products
 *   - Insurance:    +1.50% p.a. with a new policy (>= S$12,000 annualised
 *                   regular premium, or >= S$50,000 single premium)
 *   - Mortgage:     +1.25% p.a. with a new HSBC home loan of >= S$500,000
 *
 * Max standing EIR = 0.01 + 1.50 + 0.25 + 1.50 + 1.50 + 1.25 = 6.01% p.a.
 * The separate fresh-funds bonus-interest promotions (e.g. up to 2.10% p.a.
 * for Dec 2026 – Mar 2027) depend on incremental ADB and registration, so
 * they are not modelled here.
 */
export const hsbc_ega_11_2026 = (profile: Profile): ResultInterest => {
  let rate = baseInterestPercent;

  if (profile.Salary >= 5_000) rate += 1.5;
  if (profile.Spending >= 1_000) rate += 0.25;
  if (profile.Investment >= 50_000) rate += 1.5;
  if (profile.Insurance >= 12_000) rate += 1.5;
  if (profile.OneTimeLoan >= 500_000) rate += 1.25;

  return calculate_ir(profile.Savings, {
    cutoffs: [{ Cutoff: boostedInterestCap, InterestRatePercent: rate }],
    baseRatePercent: baseInterestPercent,
  });
};
