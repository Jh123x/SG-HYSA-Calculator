import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";
import { calculate_ir } from "@/logic/common";

// ── BOC SmartSaver ────────────────────────────────────────────────────
//
// Bonus interest applies to the first S$100,000 ONLY. The prevailing (base)
// rate applies to the entire balance. Insurance bonus adds 3.00% p.a. for
// eligible financial products (≥ S$12,000 annual premium simplified).
//
// Card spend tiers are NOT additive — S$2,500 gives the higher tier rate
// (not S$750 + S$2,500 stacked).

interface SmartSaverRates {
  prevailingRate: number;
  spendHigh: { atLeast: number; bonus: number };
  spendLow: { atLeast: number; bonus: number };
  salary: { atLeast: number; bonus: number };
  giro: { atLeast: number; bonus: number };
  insurance: { atLeast: number; bonus: number };
}

const smartSaverInterest =
  (rates: SmartSaverRates) =>
  (profile: Profile): ResultInterest => {
    const { Savings, Insurance, Spending, Salary, GiroTransactions } = profile;

    let bonusRate = rates.prevailingRate;

    // Card Spend (tiered — higher tier replaces lower)
    if (Spending >= rates.spendHigh.atLeast) {
      bonusRate += rates.spendHigh.bonus;
    } else if (Spending >= rates.spendLow.atLeast) {
      bonusRate += rates.spendLow.bonus;
    }

    if (Salary >= rates.salary.atLeast) bonusRate += rates.salary.bonus;
    if (GiroTransactions >= rates.giro.atLeast) bonusRate += rates.giro.bonus;
    if (Insurance >= rates.insurance.atLeast) {
      bonusRate += rates.insurance.bonus;
    }

    return calculate_ir(Savings, {
      cutoffs: [{ Cutoff: 100_000, InterestRatePercent: bonusRate }],
      baseRatePercent: rates.prevailingRate,
    });
  };

/** Rates effective 1 August 2025. */
export const bank_of_china_smart_saver_08_2025 = smartSaverInterest({
  prevailingRate: 0.2,
  spendHigh: { atLeast: 2_500, bonus: 1.25 },
  spendLow: { atLeast: 750, bonus: 0.75 },
  salary: { atLeast: 2_000, bonus: 0.8 },
  giro: { atLeast: 3, bonus: 0.1 },
  insurance: { atLeast: 12_000, bonus: 3 },
});

/** Rates effective 1 November 2025. */
export const bank_of_china_smart_saver_11_2025 = smartSaverInterest({
  prevailingRate: 0.1,
  spendHigh: { atLeast: 2_500, bonus: 0.9 },
  spendLow: { atLeast: 750, bonus: 0.6 },
  salary: { atLeast: 3_000, bonus: 0.5 },
  giro: { atLeast: 3, bonus: 0.1 },
  insurance: { atLeast: 12_000, bonus: 3 },
});
