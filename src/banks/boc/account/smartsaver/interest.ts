import { ResultInterest } from "../../../../types/interest_result";
import type {Profile} from "../../../../types/profile";
import { calculate_ir } from "../../../../logic/common";

// ── BOC SmartSaver ────────────────────────────────────────────────────
//
// Bonus interest applies to the first S$100,000 ONLY. Prevailing (base)
// rate applies to the entire balance. Insurance bonus adds 3.00% p.a.
// for eligible financial products (≥ S$12,000 annual premium simplified).
//
// Card spend tiers are NOT additive — S$2,500 gives the higher tier rate
// (not S$750 + S$2,500 stacked).

export const bank_of_china_smart_saver_08_2025 = (
  profile: Profile,
): ResultInterest => {
  const { Savings, Insurance, Spending, Salary, GiroTransactions } = profile;

  // Prevailing rate: 0.20% flat on entire balance
  const prevailingRate = 0.2;
  let bonusRate = prevailingRate;

  // Card Spend (tiered — higher tier replaces lower)
  if (Spending >= 2_500) bonusRate += 1.25;
  else if (Spending >= 750) bonusRate += 0.75;

  // Salary Crediting: S$2,000 required
  if (Salary >= 2_000) bonusRate += 0.8;

  // Bill Payments: 3 payments of ≥ S$30 each
  if (GiroTransactions >= 3) bonusRate += 0.1;

  // Financial Products (Insurance): ≥ S$12,000/yr → +3.00%
  if (Insurance >= 12_000) bonusRate += 3.0;

  return calculate_ir(Savings, {
    cutoffs: [{ Cutoff: 100_000, InterestRatePercent: bonusRate }],
    baseRatePercent: prevailingRate,
  });
};

export const bank_of_china_smart_saver_11_2025 = (
  profile: Profile,
): ResultInterest => {
  const { Savings, Insurance, Spending, Salary, GiroTransactions } = profile;

  // Prevailing rate: 0.10% flat on entire balance
  const prevailingRate = 0.1;
  let bonusRate = prevailingRate;

  // Card Spend (tiered — higher tier replaces lower)
  if (Spending >= 2_500) bonusRate += 0.9;
  else if (Spending >= 750) bonusRate += 0.6;

  // Salary Crediting: S$3,000 required
  if (Salary >= 3_000) bonusRate += 0.5;

  // Bill Payments: 3 payments of ≥ S$30 each
  if (GiroTransactions >= 3) bonusRate += 0.1;

  // Financial Products (Insurance): ≥ S$12,000/yr → +3.00%
  if (Insurance >= 12_000) bonusRate += 3.0;

  return calculate_ir(Savings, {
    cutoffs: [{ Cutoff: 100_000, InterestRatePercent: bonusRate }],
    baseRatePercent: prevailingRate,
  });
};
