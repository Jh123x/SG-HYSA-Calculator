import { calculate_ir } from "@/logic/common";
import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";

/**
 * Hong Leong Finance Premium SAVER Account.
 *
 * The rate is flat by balance tier and applies to the entire balance:
 *   S$500 to < S$200,000:     1.20% p.a.
 *   S$200,000 to < S$1,000,000: 1.08% p.a.
 *   S$1,000,000 to S$5,000,000: 0.88% p.a.
 *
 * Balances below the S$500 minimum are modelled as earning nothing.
 */
export const hlf_premium_saver_08_2025 = (profile: Profile): ResultInterest => {
  const s = profile.Savings;
  if (profile.Age < 15 || s < 500) {
    return new ResultInterest(0, profile.Savings);
  }

  let rate = 1.2;
  if (s >= 1_000_000) rate = 0.88;
  else if (s >= 200_000) rate = 1.08;

  return calculate_ir(s, { cutoffs: [], baseRatePercent: rate });
};
