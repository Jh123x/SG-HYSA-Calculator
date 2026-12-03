import { ResultInterest } from "../../../../types/interest_result";
import type {Profile} from "../../../../types/profile";
import { calculate_ir } from "../../../../logic/common";

export const gxs_interest_08_2025 = (profile: Profile): ResultInterest => {
  const { Savings } = profile;
  if (Savings < 200) return new ResultInterest(0, 0);

  return calculate_ir(Savings, {
    cutoffs: [
      { Cutoff: 85_000, InterestRatePercent: 1.38 }, // Boost Pocket
      { Cutoff: 10_000, InterestRatePercent: 1.08 }, // Base Interest rates
    ],
    baseRatePercent: 0,
  });
};

export const gxs_interest_07_2025 = (profile: Profile): ResultInterest => {
  const { Savings } = profile;
  if (Savings < 200) {
    return new ResultInterest(0, 0);
  }

  return calculate_ir(Savings, {
    cutoffs: [
      { Cutoff: 60_000, InterestRatePercent: 2.58 }, // Boost Pocket
      { Cutoff: 35_000, InterestRatePercent: 1.68 }, // Base Interest rates
    ],
    baseRatePercent: 0,
  });
};

export const gxs_interest_06_2026 = (profile: Profile): ResultInterest => {
  const { Savings } = profile;
  if (Savings < 200) return new ResultInterest(0, 0);

  return calculate_ir(Savings, {
    cutoffs: [
      { Cutoff: 85_000, InterestRatePercent: 1.22 }, // Boost Pocket (3-month)
      { Cutoff: 10_000, InterestRatePercent: 1.08 }, // Saving Pockets
    ],
    baseRatePercent: 0,
  });
};

/**
 * From Oct 2026 GXS no longer publishes a standing Saving Pockets rate — it is
 * now a limited-time promo, and the only standing rate outside Boost Pocket is
 * the Main Account at 0.88%. The calculator still models the 3-month Boost
 * Pocket (1.22%) on the first $85K, joined by the Main Account 0.88% above it.
 */
export const gxs_interest_10_2026 = (profile: Profile): ResultInterest => {
  const { Savings } = profile;
  if (Savings < 200) return new ResultInterest(0, 0);

  return calculate_ir(Savings, {
    cutoffs: [
      { Cutoff: 85_000, InterestRatePercent: 1.22 }, // Boost Pocket (3-month)
      { Cutoff: 10_000, InterestRatePercent: 0.88 }, // Main Account (Saving Pockets is a limited-time promo, no standing rate)
    ],
    baseRatePercent: 0,
  });
};

/**
 * From 25 Nov 2026 the 3-month Boost Pocket bonus rises from 0.34% to 0.62%,
 * taking the tracked 3-month rate from 1.22% to 1.50% p.a. (0.88% base +
 * 0.62% maturity bonus). The balance above the Boost Pocket stays in the Main
 * Account at 0.88% — Saving Pockets remain a limited-time promo and are not
 * modelled as a standing rate.
 */
export const gxs_interest_11_2026 = (profile: Profile): ResultInterest => {
  const { Savings } = profile;
  if (Savings < 200) return new ResultInterest(0, 0);

  return calculate_ir(Savings, {
    cutoffs: [
      { Cutoff: 85_000, InterestRatePercent: 1.5 }, // Boost Pocket (3-month: 0.88% + 0.62%)
      { Cutoff: 10_000, InterestRatePercent: 0.88 }, // Main Account
    ],
    baseRatePercent: 0,
  });
};
