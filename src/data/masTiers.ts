import { MAS_BANKING_TIERS, type MasBankingTier } from "@/types/mas";
import { bankRegistry } from "@/banks";
import { Bank } from "@/banks/core/bank";
import type { FinancialInstitution } from "@/banks/core/financial_institution";

/** A tracked account belonging to a bank. */
export interface TierAccount {
  slug: string;
  name: string;
  /** Provider logo used by the tier guide. */
  icon: string;
}

/** A bank-level row in the tier guide, with all its tracked accounts. */
export interface TierBank {
  /** Exact institution name in the MAS Financial Institutions Directory. */
  institution: string;
  /** Short display label used in the tier table. */
  label: string;
  /** Canonical `/bank/<bank>` overview path. */
  path: string;
  /** Icon shown above the bank name. */
  icon: string;
  /** Tracked accounts offered by this institution. */
  accounts: TierAccount[];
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

/** Tiers shown in the main tier table; SGS Primary Dealer is shown separately. */
export const LICENCE_TIERS: MasBankingTier[] = MAS_BANKING_TIERS.filter(
  (tier) => tier !== "SGS Primary Dealer",
);

/** Main table rows: the eight licence tiers plus the non-bank "tier". */
export type TierRow = MasBankingTier | "Not a bank";
export const TIER_ROWS: TierRow[] = [...LICENCE_TIERS, "Not a bank"];

export const NOT_A_BANK_SUMMARY =
  "Products in this group are not bank deposits. They are offered by MAS-licensed investment platforms rather than banks, so money placed there is an investment — not a Singapore-dollar deposit — and the protections that apply to bank deposits do not all apply.";

export const NOT_A_BANK_POINTS: { title: string; body: string }[] = [
  {
    title: "No SDIC deposit insurance",
    body: "SDIC's Deposit Insurance Scheme protects Singapore-dollar deposits of up to S$100,000 per customer at full banks and finance companies. Foreign-currency deposits and investment products are not covered by SDIC.",
  },
  {
    title: "Customer funds must be segregated",
    body: "MAS requires fund managers to keep customer monies separate from the company's own money under independent custody, typically in segregated, ringfenced accounts rather than on the platform's own balance sheet.",
  },
  {
    title: "A licence is not a guarantee",
    body: "MAS licensing means there is regulatory oversight, not a capital guarantee. If an investment platform winds down, segregated investments can be redeemed and returned, but their value can still fall.",
  },
  {
    title: "Check before you deposit",
    body: "Use the MAS Financial Institutions Directory and the MAS Investor Alert List to check a provider's status, and read its terms and custody arrangements before depositing.",
  },
];

export const NOT_A_BANK_SOURCE_URL =
  "https://www.channelnewsasia.com/singapore/mas-licence-sdic-investment-chocolate-finance-4995486";
export const NOT_A_BANK_SOURCE_LABEL =
  "CNA Explains: What happens if a Singapore-licensed investment platform goes under?";

function emptyTierMap(): Record<MasBankingTier, TierBank[]> {
  return Object.fromEntries(
    MAS_BANKING_TIERS.map((tier) => [tier, [] as TierBank[]]),
  ) as Record<MasBankingTier, TierBank[]>;
}

/** Banks whose card badge is this primary licence tier. */
export const banksByPrimaryTier = emptyTierMap();

/**
 * Banks that also hold this licence/status, but whose card badge shows a
 * different primary tier (e.g. DBS is primarily a Local Bank and also an SGS
 * Primary Dealer).
 */
export const banksWithAdditionalTier = emptyTierMap();

/** Tracked providers that are not MAS-regulated banks. */
export const nonBankAccounts: TierAccount[] = [];

function toTierAccounts(institution: FinancialInstitution): TierAccount[] {
  return institution.accounts.map((account) => ({
    slug: account.slug,
    name: account.name,
    icon: account.logo ?? institution.logo,
  }));
}

function addBank(
  map: Record<MasBankingTier, TierBank[]>,
  tier: MasBankingTier,
  bank: Bank,
  accounts: TierAccount[],
) {
  let entry = map[tier].find(
    (candidate) => candidate.institution === bank.mas.institution,
  );
  if (!entry) {
    entry = {
      institution: bank.mas.institution,
      label: bank.name,
      path: bankRegistry.getInstitutionPath(bank),
      icon: bank.logo,
      accounts: [],
    };
    map[tier].push(entry);
  }
  entry.accounts.push(...accounts);
}

for (const institution of bankRegistry.institutions) {
  const accounts = toTierAccounts(institution);

  if (!(institution instanceof Bank)) {
    nonBankAccounts.push(...accounts);
    continue;
  }

  addBank(banksByPrimaryTier, institution.mas.tier, institution, accounts);
  for (const tier of institution.mas.also ?? []) {
    addBank(banksWithAdditionalTier, tier, institution, accounts);
  }
}

for (const tier of MAS_BANKING_TIERS) {
  banksByPrimaryTier[tier].sort((a, b) => a.label.localeCompare(b.label));
  banksWithAdditionalTier[tier].sort((a, b) =>
    a.label.localeCompare(b.label),
  );
}
nonBankAccounts.sort((a, b) => a.name.localeCompare(b.name));
