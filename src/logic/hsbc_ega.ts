import type { RateSnapshot } from "../types/history";
import { calculate_ir } from "./common";
import { ResultInterest } from "../types/interest_result";
import type { Profile } from "../types/profile";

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

export const hsbcEgaHistory: RateSnapshot[] = [
  {
    effectiveDate: "2025-11-01",
    interestFn: hsbc_ega_11_2025,
    sourceUrl:
      "https://web.archive.org/web/2025/https://www.hsbc.com.sg/content/dam/hsbc/sg/documents/accounts/everyday-global/terms-and-conditions-governing-everydayrewards-programme-new.pdf",
    changeSummary:
      "Everyday+ Rewards (from 1 Nov 2025).\nBase 0.05% p.a. on entire balance.\n+1.00% p.a. on monthly top-up (capped at S$300/month).\nTop-up = increase in Deposits ADB from Fresh Funds vs previous month.\nAssumes a S$2K deposit (S$5K Premier) and 5 Eligible Transactions.",
  },
  {
    effectiveDate: "2026-11-01",
    interestFn: hsbc_ega_11_2026,
    sourceUrl: "https://www.hsbc.com.sg/accounts/rewardsplus/",
    changeSummary:
      "HSBC Rewards+ launched, replacing Everyday+.\nBase 0.01% on entire balance.\nSalary ≥S$5K: +1.50%\nSpend ≥S$1K: +0.25%\nInvest ≥S$50K: +1.50%\nInsurance ≥S$12K/yr: +1.50%\nNew home loan ≥S$500K: +1.25%\nBoosted rates capped at first S$100K\nMax 6.01% p.a.",
  },
];
