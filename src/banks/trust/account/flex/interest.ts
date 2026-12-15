import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";
import { calculate_ir } from "@/logic/common";

/**
 * Trust Bank Flex Plan (Trust+ required, min S$100K).
 *
 * The plan pays the base rate plus the top three of eight "scoops". Each
 * scoop has a fixed qualification rule; only its bonus percentage changes
 * between rate cards, so the rules live in one factory and each snapshot
 * supplies the percentages.
 */
interface TrustFlexRates {
  base: number;
  referral: number;
  investment: number;
  salary: number;
  adb: number;
  cardSpendNtuc: number;
  cardSpendNonNtuc: number;
  adbIncrease: number;
  payNow: number;
  fxSpend: number;
}

const trustFlexInterest =
  (rates: TrustFlexRates) =>
  (profile: Profile): ResultInterest => {
    const {
      Savings,
      Salary,
      Spending,
      Investment,
      IsNTUCMember,
      MonthlyAccIncrease,
      ReferredCustomer,
      PayNowReceived,
      FXSpend,
    } = profile;

    const scoops: number[] = [];

    // Refer a new Trust credit card customer approved within the month.
    if (ReferredCustomer) scoops.push(rates.referral);
    // Invest S$20K in TrustInvest.
    if (Investment >= 20_000) scoops.push(rates.investment);
    // Salary S$1,500 via GIRO.
    if (Salary >= 1500) scoops.push(rates.salary);
    // Maintain S$100K ADB.
    if (Savings >= 100_000) scoops.push(rates.adb);
    // 5 × S$30 card spends.
    if (Spending >= 150) {
      scoops.push(IsNTUCMember ? rates.cardSpendNtuc : rates.cardSpendNonNtuc);
    }
    // Increase ADB by S$3K from the previous month.
    if (MonthlyAccIncrease >= 3_000) scoops.push(rates.adbIncrease);
    // Receive S$1,500 in incoming PayNow.
    if (PayNowReceived >= 1500) scoops.push(rates.payNow);
    // Spend S$500 in foreign currency.
    if (FXSpend >= 500) scoops.push(rates.fxSpend);

    const bonusSum = scoops
      .sort((a, b) => b - a)
      .slice(0, 3)
      .reduce((sum, value) => sum + value, 0);

    return calculate_ir(Savings, {
      cutoffs: [
        { Cutoff: 1_200_000, InterestRatePercent: rates.base + bonusSum },
      ],
      baseRatePercent: 0.05,
    });
  };

// Flex Plan launch: 8 October 2025 — up to 2.50% p.a.
export const trust_bank_flex_10_2025 = trustFlexInterest({
  base: 0.1,
  referral: 1.2,
  investment: 0.7,
  salary: 0.5,
  adb: 0.4,
  cardSpendNtuc: 0.3,
  cardSpendNonNtuc: 0.2,
  adbIncrease: 0.2,
  payNow: 0.2,
  fxSpend: 0.2,
});

// 1 March 2026 — max trimmed to 2.40%.
export const trust_bank_flex_03_2026 = trustFlexInterest({
  base: 0.05,
  referral: 1.2,
  investment: 0.7,
  salary: 0.45,
  adb: 0.3,
  cardSpendNtuc: 0.2,
  cardSpendNonNtuc: 0.1,
  adbIncrease: 0.2,
  payNow: 0.15,
  fxSpend: 0.15,
});

// 5 June 2026 — current rates.
export const trust_bank_flex_07_2026 = trustFlexInterest({
  base: 0.05,
  referral: 1.2,
  investment: 0.7,
  salary: 0.45,
  adb: 0.3,
  cardSpendNtuc: 0.2,
  cardSpendNonNtuc: 0.1,
  adbIncrease: 0.2,
  payNow: 0.15,
  fxSpend: 0.15,
});
