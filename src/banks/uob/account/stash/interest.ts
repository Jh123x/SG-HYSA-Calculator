import { calculate_ir } from "@/logic/common";
import type { Interest } from "@/types/interest";
import { ResultInterest } from "@/types/interest_result";
import type { Profile } from "@/types/profile";

/**
 * UOB Stash pays bonus interest on the first S$100,000 when the monthly
 * average balance is maintained or increased versus the previous month.
 *
 * The profile model has no "MAB maintained" field, so these functions assume
 * the criterion is met (the calculator shows the maximum achievable rate) and
 * the account description tells users that only the 0.05% base rate applies
 * when the balance falls.
 *
 * `tierRates` are the total rates (base + bonus) for the three S$30,000
 * bonus tiers; the first S$10,000 and balances above S$100,000 always earn
 * the 0.05% base rate.
 */
const stashInterest =
  (tierRates: readonly [number, number, number]) =>
  (profile: Profile): ResultInterest => {
    const interest: Interest = {
      cutoffs: [
        { Cutoff: 10_000, InterestRatePercent: 0.05 },
        { Cutoff: 30_000, InterestRatePercent: tierRates[0] },
        { Cutoff: 30_000, InterestRatePercent: tierRates[1] },
        { Cutoff: 30_000, InterestRatePercent: tierRates[2] },
      ],
      baseRatePercent: 0.05,
    };

    return calculate_ir(profile.Savings, interest);
  };

/** Rates effective 1 July 2025: max EIR 2.04% on S$100,000. */
export const uob_stash_interest_07_2025 = stashInterest([1.6, 2.2, 3.0]);

/** Rates effective 1 December 2025: max EIR 1.51% on S$100,000. */
export const uob_stash_interest_12_2025 = stashInterest([1.4, 1.6, 2.0]);

/** Rates effective 1 November 2026: max EIR 1.92% on S$100,000. */
export const uob_stash_interest_11_2026 = stashInterest([1.5, 1.9, 3.0]);
