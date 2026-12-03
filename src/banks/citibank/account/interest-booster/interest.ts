import { ResultInterest } from "../../../../types/interest_result";
import type { Profile } from "../../../../types/profile";
import { calculate_ir } from "../../../../logic/common";

/**
 * Citi Interest Booster Account — the mass-market (Citi Plus) savings account,
 * NOT restricted to Citigold. Base 1.50% p.a. on the first S$50,000 (0.01% above),
 * with six stackable bonus missions (bonus interest capped at the first S$50,000):
 *   - Spend:  +0.2% (>= S$500 eligible retail spend/mo)
 *   - Invest: +0.6% (3 investment transactions >= S$1,000/mo)
 *   - Insure: +0.6% (new regular-premium policy >= S$5,000/yr)
 *   - Borrow: +0.8% (new home loan >= S$500,000)
 *   - Save:   +0.2% (increase ADB by >= S$1,500/mo)
 *   - Birthday month: +0.1%
 * Max 4.0% p.a.
 */
export const citi_interest_booster_11_2025 = (profile: Profile): ResultInterest => {
  if (profile.Age < 18) return new ResultInterest(0, profile.Savings);

  const bonus = 0.01; // base above S$50K
  let ir = 1.5; // upsized base on first S$50K

  if (profile.Spending >= 500) ir += 0.2;
  if (profile.Investment >= 1_000) ir += 0.6;
  if (profile.Insurance >= 5_000) ir += 0.6;
  if (profile.OneTimeLoan >= 500_000) ir += 0.8;
  if (profile.MonthlyAccIncrease >= 1_500) ir += 0.2;
  if (profile.Age >= 18) ir += 0.1; // birthday month (every account holder has one)

  return calculate_ir(profile.Savings, {
    cutoffs: [{ Cutoff: 50_000, InterestRatePercent: ir }],
    baseRatePercent: bonus,
  });
};
