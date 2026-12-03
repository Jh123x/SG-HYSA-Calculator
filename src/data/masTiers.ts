import { MAS_BANKING_TIERS, type MasBankingTier } from "../types/mas";
import { banks } from "./banks";

/** A tracked account shown in the tier guide. */
export interface TierAccount {
  slug: string;
  name: string;
}

/**
 * Plain-language explanation of each MAS banking licence type/status.
 *
 * These are simplified guides, not legal definitions. The badge on an account
 * card reflects the primary licence tier; a bank may hold other licences or
 * statuses as well.
 */
export const TIER_DESCRIPTIONS: Record<MasBankingTier, string> = {
  "Local Bank":
    "A Singapore-incorporated bank licensed under the Banking Act. Local banks can offer the full range of banking services, including retail deposits, branches and ATMs.",
  "Qualifying Full Bank":
    "A foreign bank with Qualifying Full Bank privileges. QFBs can operate a wider retail network in Singapore than a standard Full Bank, including more branches and ATMs.",
  "Full Bank":
    "A foreign bank with a full banking licence. It can conduct a broad range of banking business, though its retail network and deposit-taking scope are generally more limited than a Qualifying Full Bank's.",
  "Wholesale Bank":
    "A foreign bank licensed for wholesale banking. It serves corporates and institutional clients rather than retail customers, and retail deposit-taking is restricted.",
  "Merchant Bank":
    "A merchant bank focused on corporate finance, advisory, underwriting and capital markets services. Merchant banks generally do not offer retail savings accounts.",
  "Finance Company":
    "A finance company licensed under the Finance Companies Act. It can take deposits and make loans, but offers a narrower range of services than a bank.",
  "Representative Office (Banking)":
    "A representative office of a foreign bank. It can carry out liaison, research and promotional work, but cannot conduct banking business in Singapore.",
  "Financial Holding Company (Banking)":
    "A holding company of a banking group designated under the Banking Act. It is not itself a bank and does not take retail deposits.",
  "SGS Primary Dealer":
    "An institution appointed by MAS as a primary dealer for Singapore Government Securities (SGS). This is a market-making role, not a separate retail banking licence; the institution's banking tier is listed separately.",
};

export const NON_BANK_DESCRIPTION =
  "This product is not offered by a MAS-regulated bank or finance company. It is not a bank deposit, so bank deposit protections may not apply. Check the provider's terms before depositing.";

function emptyTierMap(): Record<MasBankingTier, TierAccount[]> {
  return Object.fromEntries(
    MAS_BANKING_TIERS.map((tier) => [tier, [] as TierAccount[]]),
  ) as Record<MasBankingTier, TierAccount[]>;
}

/** Accounts whose card badge is this primary licence tier. */
export const accountsByPrimaryTier = emptyTierMap();

/**
 * Accounts whose institution also holds this licence/status, but whose card
 * badge shows a different primary tier (e.g. DBS is primarily a Local Bank and
 * also an SGS Primary Dealer).
 */
export const accountsWithAdditionalTier = emptyTierMap();

/** Tracked providers that are not MAS-regulated banks. */
export const nonBankAccounts: TierAccount[] = [];

for (const [slug, bank] of Object.entries(banks)) {
  const account: TierAccount = { slug, name: bank.name };

  if (!bank.mas) {
    nonBankAccounts.push(account);
    continue;
  }

  accountsByPrimaryTier[bank.mas.tier].push(account);
  for (const tier of bank.mas.also ?? []) {
    accountsWithAdditionalTier[tier].push(account);
  }
}
