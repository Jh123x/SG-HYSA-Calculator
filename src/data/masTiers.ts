import { MAS_BANKING_TIERS, type MasBankingTier } from "../types/mas";
import { banks } from "./banks";

/** A tracked account belonging to a bank. */
export interface TierAccount {
  slug: string;
  name: string;
}

/** A bank-level row in the tier guide, with all its tracked accounts. */
export interface TierBank {
  /** Exact institution name in the MAS Financial Institutions Directory. */
  institution: string;
  /** Short display label used in the tier table. */
  label: string;
  /** MAS FID detail page for the institution. */
  masUrl: string;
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

/** Short, recognisable bank names for the tier table. */
const BANK_LABELS: Record<string, string> = {
  "United Overseas Bank Limited": "UOB",
  "Oversea-Chinese Banking Corporation Limited": "OCBC",
  "Maribank Singapore Private Limited": "Maribank",
  "Standard Chartered Bank (Singapore) Limited": "Standard Chartered",
  "Trust Bank Singapore Limited": "Trust Bank",
  "DBS Bank Ltd.": "DBS",
  "GXS Bank Pte. Ltd.": "GXS",
  "Bank of China Limited": "Bank of China",
  "Maybank Singapore Limited": "Maybank",
  "Citibank Singapore Limited": "Citibank",
  "HSBC Bank (Singapore) Limited": "HSBC",
  "CIMB Bank Berhad": "CIMB",
};

/** Committed bank marks under public/bank-icons. */
const BANK_ICONS: Record<string, string> = {
  "United Overseas Bank Limited": "/bank-icons/uob.png",
  "Oversea-Chinese Banking Corporation Limited": "/bank-icons/ocbc.png",
  "Maribank Singapore Private Limited": "/bank-icons/maribank.png",
  "Standard Chartered Bank (Singapore) Limited":
    "/bank-icons/standard-chartered.png",
  "Trust Bank Singapore Limited": "/bank-icons/trust-bank.png",
  "DBS Bank Ltd.": "/bank-icons/dbs.png",
  "GXS Bank Pte. Ltd.": "/bank-icons/gxs.png",
  "Bank of China Limited": "/bank-icons/bank-of-china.png",
  "Maybank Singapore Limited": "/bank-icons/maybank.svg",
  "Citibank Singapore Limited": "/bank-icons/citibank.png",
  "HSBC Bank (Singapore) Limited": "/bank-icons/hsbc.png",
  "CIMB Bank Berhad": "/bank-icons/cimb.png",
};

/** Icons for products that are not MAS-regulated banks. */
export const NON_BANK_ICONS: Record<string, string> = {
  "chocolate-finance": "/bank-icons/chocolate-finance.png",
};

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

function addAccount(
  map: Record<MasBankingTier, TierBank[]>,
  tier: MasBankingTier,
  account: TierAccount,
  mas: { institution: string; url: string },
) {
  let bank = map[tier].find(
    (entry) => entry.institution === mas.institution,
  );
  if (!bank) {
    bank = {
      institution: mas.institution,
      label: BANK_LABELS[mas.institution] ?? mas.institution,
      masUrl: mas.url,
      icon: BANK_ICONS[mas.institution] ?? "",
      accounts: [],
    };
    map[tier].push(bank);
  }
  bank.accounts.push(account);
}

for (const [slug, bank] of Object.entries(banks)) {
  const account: TierAccount = { slug, name: bank.name };

  if (!bank.mas) {
    nonBankAccounts.push(account);
    continue;
  }

  addAccount(banksByPrimaryTier, bank.mas.tier, account, bank.mas);
  for (const tier of bank.mas.also ?? []) {
    addAccount(banksWithAdditionalTier, tier, account, bank.mas);
  }
}

for (const tier of MAS_BANKING_TIERS) {
  banksByPrimaryTier[tier].sort((a, b) => a.label.localeCompare(b.label));
  banksWithAdditionalTier[tier].sort((a, b) =>
    a.label.localeCompare(b.label),
  );
}
nonBankAccounts.sort((a, b) => a.name.localeCompare(b.name));
