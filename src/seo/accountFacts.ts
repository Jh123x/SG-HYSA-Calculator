/**
 * Account facts used by the SEO builders.
 *
 * Kept separate from `site.ts` so the pure title/description builders do not
 * pull the bank registry into every page's chunk. The figures come from the
 * account's own current rate function, so a rate change updates the metadata
 * without anyone editing prose.
 */

import type { Account } from "@/banks/core/account";
import { deriveCurrentFromHistory } from "@/banks/core/current_rate";
import { NewProfile } from "@/types/profile";
import { latestHistoryDate } from "./site";

/**
 * Illustrative profile used in account descriptions. It matches the guide's
 * S$50,000 comparison: salary credited, some card spending and three GIRO
 * transactions, but no investment or insurance products.
 */
export const SEO_ILLUSTRATIVE_PROFILE = NewProfile({
    Savings: 50_000,
    Age: 30,
    Salary: 5_000,
    Spending: 1_000,
    GiroTransactions: 3,
});

/**
 * Balances to try for the illustrative EIR, smallest first. Accounts with a
 * minimum qualifying balance (Citi Wealth First) would otherwise always be
 * described as earning nothing.
 */
const ILLUSTRATIVE_BALANCES = [50_000, 100_000, 150_000, 250_000, 500_000];

export interface AccountSeoFacts {
    /** Effective interest rate for the illustrative profile, as a percentage. */
    eir: number;
    /** Balance in SGD that produced {@link eir}. */
    savings: number;
    /** Effective date of the newest rate snapshot in force, if any. */
    asOf?: string;
}

/** Live EIR and rate date for one account, derived from its history. */
export function accountSeoFacts(account: Account): AccountSeoFacts {
    const { interestFn } = deriveCurrentFromHistory(account.history);

    let savings = ILLUSTRATIVE_BALANCES[0];
    for (const balance of ILLUSTRATIVE_BALANCES) {
        const result = interestFn({
            ...SEO_ILLUSTRATIVE_PROFILE,
            Savings: balance,
        });
        savings = balance;
        if (result.toYearly() > 0) break;
    }

    const result = interestFn({
        ...SEO_ILLUSTRATIVE_PROFILE,
        Savings: savings,
    });

    return {
        eir: result.toYearlyPercent(),
        savings,
        asOf: latestHistoryDate(account.history),
    };
}
