import type { RateSnapshot } from "../types/history";
import { calculate_ir } from "./common";
import { ResultInterest } from "../types/interest_result";
import type { Profile } from "../types/profile";

const baseInterestPercent = 0.01;
const boostedInterestCap = 100_000;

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
    effectiveDate: "2026-11-01",
    interestFn: hsbc_ega_11_2026,
    sourceUrl: "https://www.hsbc.com.sg/accounts/rewardsplus/",
    changeSummary:
      "HSBC Rewards+ (from 1 Nov 2026).\nBase 0.01% on entire balance.\nSalary ≥S$5K: +1.50%\nSpend ≥S$1K: +0.25%\nInvest ≥S$50K: +1.50%\nInsurance ≥S$12K/yr: +1.50%\nNew home loan ≥S$500K: +1.25%\nBoosted rates capped at first S$100K\nMax 6.01% p.a.",
  },
];
