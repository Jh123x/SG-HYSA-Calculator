import type { RateSnapshot } from "../types/history";
import { calculate_ir } from "./common";
import { ResultInterest } from "../types/interest_result";
import type { Profile } from "../types/profile";

/** Salary/card add-ons apply only to the first S$25,000. */
const bonusCap = 25_000;

/** [first S$25K, next S$25K, next S$25K, above S$75K] */
type TierRates = readonly [number, number, number, number];

/**
 * CIMB Visa Signature card bonus rules.
 * - `legacy` (until 31 Dec 2025): +1.00% with >= S$300 spend, +1.50% with >= S$800.
 * - `current` (from 1 Jan 2026): +1.00% with >= S$800 spend only.
 */
type CardBonus = "legacy" | "current";

/**
 * CIMB FastSaver Account.
 *
 * Prevailing rates are cumulative across four balance bands. Two standing
 * add-ons stack on the first S$25,000:
 *   - Salary credit (or a S$1,000 monthly GIRO standing instruction): +0.50%.
 *     The profile only tracks credited salary, so the GIRO alternative cannot
 *     be detected.
 *   - CIMB Visa Signature card spend, per the card-bonus rules above.
 *
 * The time-limited fresh-funds bonus (up to 1.30% p.a., part of the 3.30%
 * headline) depends on incremental balances and is not modelled.
 *
 * Rate sources: CIMB's savings-account rates page and the 2025 rate-revision
 * notices. Card-bonus sources: the CIMB Bundle Promotion T&Cs for Jul-Dec 2025
 * and Jan-Jun 2026.
 */
const makeFastSaverInterest =
  (tiers: TierRates, cardBonus: CardBonus) =>
  (profile: Profile): ResultInterest => {
    // CIMB FastSaver is open to applicants aged 16 and above.
    if (profile.Age < 16) return new ResultInterest(0, profile.Savings);

    const [firstTier, secondTier, thirdTier, aboveTier] = tiers;

    const result = calculate_ir(profile.Savings, {
      cutoffs: [
        { Cutoff: 25_000, InterestRatePercent: firstTier },
        { Cutoff: 25_000, InterestRatePercent: secondTier },
        { Cutoff: 25_000, InterestRatePercent: thirdTier },
      ],
      baseRatePercent: aboveTier,
    });

    let bonusRate = 0;
    if (profile.Salary >= 1_000) bonusRate += 0.5;

    if (cardBonus === "legacy") {
      if (profile.Spending >= 800) bonusRate += 1.5;
      else if (profile.Spending >= 300) bonusRate += 1;
    } else if (profile.Spending >= 800) {
      bonusRate += 1;
    }

    if (bonusRate > 0) {
      result.addInterest((Math.min(profile.Savings, bonusCap) * bonusRate) / 100);
    }

    return result;
  };

/** Rates effective 1 November 2022. */
export const cimb_fastsaver_interest_11_2022 = makeFastSaverInterest(
  [1.5, 2.5, 3.5, 0.8],
  "legacy",
);

/** Rates effective 1 October 2024. */
export const cimb_fastsaver_interest_10_2024 = makeFastSaverInterest(
  [1.19, 2.19, 3.3, 0.8],
  "legacy",
);

/** Rates effective 1 April 2025. */
export const cimb_fastsaver_interest_04_2025 = makeFastSaverInterest(
  [1.19, 2.09, 2.7, 0.8],
  "legacy",
);

/** Rates effective 5 August 2025. */
export const cimb_fastsaver_interest_08_2025 = makeFastSaverInterest(
  [0.88, 1.78, 2.5, 0.8],
  "legacy",
);

/** Rates effective 20 September 2025. */
export const cimb_fastsaver_interest_09_2025 = makeFastSaverInterest(
  [0.68, 1.48, 2.18, 0.8],
  "legacy",
);

/** Rates effective 20 October 2025; the legacy card bonus is still in force. */
export const cimb_fastsaver_interest_10_2025 = makeFastSaverInterest(
  [0.5, 1.08, 1.58, 0.5],
  "legacy",
);

/**
 * From 1 January 2026 the card bonus drops to +1.00% with >= S$800 spend.
 * The prevailing balance tiers are unchanged.
 */
export const cimb_fastsaver_interest_01_2026 = makeFastSaverInterest(
  [0.5, 1.08, 1.58, 0.5],
  "current",
);

export const cimbFastSaverHistory: RateSnapshot[] = [
  {
    effectiveDate: "2022-11-01",
    interestFn: cimb_fastsaver_interest_11_2022,
    sourceUrl:
      "https://web.archive.org/web/2023/https://www.cimb.com.sg/en/personal/help-support/rates-charges/rates/savings-account-rates.html",
    changeSummary:
      "Rates effective 1 Nov 2022: 1.50% (first $25K), 2.50% (next $25K), 3.50% (next $25K), 0.80% (above $75K).\nSalary ≥S$1,000: +0.50%; card spend ≥S$300: +1.00% / ≥S$800: +1.50%, both on the first $25K.",
  },
  {
    effectiveDate: "2024-10-01",
    interestFn: cimb_fastsaver_interest_10_2024,
    sourceUrl:
      "https://web.archive.org/web/2024/https://www.cimb.com.sg/en/personal/help-support/rates-charges/rates/savings-account-rates.html",
    changeSummary:
      "Reduced: 1.50%→1.19% (first $25K), 2.50%→2.19% (next $25K), 3.50%→3.30% (next $25K).\nAbove $75K unchanged at 0.80%.\nCard and salary bonuses unchanged.",
  },
  {
    effectiveDate: "2025-04-01",
    interestFn: cimb_fastsaver_interest_04_2025,
    sourceUrl:
      "https://www.cimb.com.sg/en/personal/important-notices/2025/revision-of-interest-profit-rates-apr25.html",
    changeSummary:
      "Third tier cut 3.30%→2.70%; first two tiers and above $75K unchanged.\nCard and salary bonuses unchanged.",
  },
  {
    effectiveDate: "2025-08-05",
    interestFn: cimb_fastsaver_interest_08_2025,
    sourceUrl:
      "https://www.cimb.com.sg/en/personal/important-notices/2025/revision-of-interest-profit-rates-aug25.html",
    changeSummary:
      "Reduced: 1.19%→0.88%, 2.09%→1.78%, 2.70%→2.50%. Above $75K unchanged at 0.80%.",
  },
  {
    effectiveDate: "2025-09-20",
    interestFn: cimb_fastsaver_interest_09_2025,
    sourceUrl:
      "https://www.cimb.com.sg/en/personal/important-notices/2025/revision-of-interest-profit-rates-sep25.html",
    changeSummary:
      "Reduced: 0.88%→0.68%, 1.78%→1.48%, 2.50%→2.18%. Above $75K unchanged at 0.80%.",
  },
  {
    effectiveDate: "2025-10-20",
    interestFn: cimb_fastsaver_interest_10_2025,
    sourceUrl:
      "https://www.cimb.com.sg/en/personal/important-notices/2025/revision-of-interest-profit-rates-oct25.html",
    changeSummary:
      "Cut: 0.68%→0.50%, 1.48%→1.08%, 2.18%→1.58%, above $75K 0.80%→0.50%.\nCard +1.00% (≥S$300) / +1.50% (≥S$800) and salary +0.50% unchanged.",
  },
  {
    effectiveDate: "2026-01-01",
    interestFn: cimb_fastsaver_interest_01_2026,
    sourceUrl:
      "https://web.archive.org/web/2026/https://www.cimbpreferred.com.sg/content/dam/cimbsg/personal/document/tnc/promotions/2026/casa---bundle/fs-vs-bundle-promo.pdf",
    changeSummary:
      "Base tiers unchanged.\nCard bonus reduced to +1.00% with ≥S$800 spend (was +1.00% at ≥S$300 or +1.50% at ≥S$800).\nSalary +0.50% unchanged.",
  },
];
