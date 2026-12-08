import { calculate_ir } from "@/logic/common";
import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";

/**
 * POSB's standard everyday savings account.
 *
 * A flat 0.05% p.a. on the entire balance with no bonus categories and no
 * qualifying criteria. Tracked as the no-requirements baseline next to the
 * DBS Multiplier.
 */
export const posb_savings_interest_05_2024 = (
  profile: Profile,
): ResultInterest =>
  calculate_ir(profile.Savings, {
    cutoffs: [],
    baseRatePercent: 0.05,
  });
