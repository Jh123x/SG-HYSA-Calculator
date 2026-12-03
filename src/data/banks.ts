/**
 * Bank registry — pure data layer (no React / JSX).
 *
 * Keys are URL-safe slugs (e.g. "uob-one-account", "ocbc-360-account").
 * remarks are plain text strings using lightweight conventions:
 *   **bold**            → rendered as <b> in React
 *   [text](url)         → rendered as <LocalLink> in React
 *
 * This module is safe to import from non-React contexts
 * (scripts, build tools, tests with minimal deps, etc.).
 */

import { type Profile, NewProfile } from "../types/profile";
import { uobHistory } from "../logic/uob";
import { gxsHistory } from "../logic/gxs";
import { ocbcHistory } from "../logic/ocbc360";
import {
  maybankSaveUpHistory,
  maybankIsavvyHistory,
  maybankIsavvyPlusHistory,
} from "../logic/maybank";
import { citiHistory, citiInterestBoosterHistory } from "../logic/citibank";
import { standChartHistory } from "../logic/stand_chart";
import { dbsMultiplierHistory } from "../logic/dbs_multiplier";
import {
  trustBankZenHistory,
  trustBankSignatureHistory,
  trustBankFlexHistory,
} from "../logic/trust_bank";
import { maribankHistory } from "../logic/maribank";
import { deriveCurrentFromHistory } from "../logic/history";
import { bocSuperSaverHistory, bocSmartSaverHistory } from "../logic/bank_of_china";
import { chocoFinanceHistory } from "../logic/choco_finance";
import { hsbcEgaHistory } from "../logic/hsbc_ega";
import { cimbFastSaverHistory } from "../logic/cimb_fastsaver";
import type { BankData } from "../types/bank_data";
import type { MasRegistration } from "../types/mas";
import { FIELDS } from "../consts/fields";
import type { InterestFn } from "../types/interest";

// Pre-compute Mari current rate so remarks are self-contained
const _mariCurrentRate = (() => {
  const { interestFn } = deriveCurrentFromHistory(maribankHistory);
  return interestFn(NewProfile({ Savings: 10000 }))
    .toYearlyPercent()
    .toFixed(2);
})();

// ── MAS Financial Institutions Directory registrations ──────────────
// Source: https://eservices.mas.gov.sg/fid (retrieved 3 Dec 2026).
// Only institutions tracked on this site are listed. `tier` is the primary
// banking licence type shown on the rate cards; `also` lists any additional
// MAS licence types/statuses held by the same institution.

const mas = (registration: MasRegistration): MasRegistration => registration;

const MAS = {
  uob: mas({
    tier: "Local Bank",
    institution: "United Overseas Bank Limited",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/109-UNITED-OVERSEAS-BANK-LIMITED",
    also: ["SGS Primary Dealer"],
  }),
  ocbc: mas({
    tier: "Local Bank",
    institution: "Oversea-Chinese Banking Corporation Limited",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/108-OVERSEA-CHINESE-BANKING-CORPORATION-LIMITED",
    also: ["SGS Primary Dealer"],
  }),
  mari: mas({
    tier: "Local Bank",
    institution: "Maribank Singapore Private Limited",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/248595-MARIBANK-SINGAPORE-PRIVATE-LIMITED",
  }),
  standardChartered: mas({
    tier: "Qualifying Full Bank",
    institution: "Standard Chartered Bank (Singapore) Limited",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/2623-STANDARD-CHARTERED-BANK-SINGAPORE-LIMITED",
    also: ["SGS Primary Dealer"],
  }),
  trust: mas({
    tier: "Full Bank",
    institution: "Trust Bank Singapore Limited",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/237846-TRUST-BANK-SINGAPORE-LIMITED",
  }),
  dbs: mas({
    tier: "Local Bank",
    institution: "DBS Bank Ltd.",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/166-DBS-BANK-LTD",
    also: ["SGS Primary Dealer"],
  }),
  gxs: mas({
    tier: "Local Bank",
    institution: "GXS Bank Pte. Ltd.",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/247573-GXS-BANK-PTE-LTD",
  }),
  boc: mas({
    tier: "Qualifying Full Bank",
    institution: "Bank of China Limited",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/3026-BANK-OF-CHINA-LIMITED",
    also: ["SGS Primary Dealer"],
  }),
  maybank: mas({
    tier: "Qualifying Full Bank",
    institution: "Maybank Singapore Limited",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/219553-MAYBANK-SINGAPORE-LIMITED",
  }),
  citi: mas({
    tier: "Qualifying Full Bank",
    institution: "Citibank Singapore Limited",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/1285-CITIBANK-SINGAPORE-LIMITED",
  }),
  hsbc: mas({
    tier: "Qualifying Full Bank",
    institution: "HSBC Bank (Singapore) Limited",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/200568-HSBC-BANK-SINGAPORE-LIMITED",
  }),
  cimb: mas({
    tier: "Full Bank",
    institution: "CIMB Bank Berhad",
    url: "https://eservices.mas.gov.sg/fid/institution/detail/3336-CIMB-BANK-BERHAD",
  }),
};


export const banks: Record<string, BankData> = {
  "uob-one-account": {
    name: "UOB One",
    url: "https://www.uob.com.sg/assets/web-resources/personal/pdf/save/everyday-accounts/revision-of-interest-rates-for-uob-one-account.pdf",
    mas: MAS.uob,
    remarks: "Visit their official website to find out more",
    history: uobHistory,
  },
  "ocbc-360-account": {
    name: "OCBC 360",
    url: "https://www.ocbc.com/personal-banking/notices",
    mas: MAS.ocbc,
    remarks: "Visit the official website to find out more",
    history: ocbcHistory,
  },
  "mari-savings-account": {
    name: "Mari Savings",
    url: "https://www.maribank.sg/product/mari-savings-account/",
    mas: MAS.mari,
    remarks: `Base ${_mariCurrentRate}% applies to the first $100,000 (nothing above).\nSalary credited (≥ S$500/mo): +0.20%\nShopeeVIP member: +0.40%\nMax 1.48% p.a. (excludes the 1.60% new-user bonus for the first 30 days)\nReferral code: **4QTP99MT**`,
    history: maribankHistory,
  },
  "standard-chartered-bonus-saver": {
    name: "Standard Chartered Bonus$aver",
    url: "https://www.sc.com/sg/save/current-accounts/bonussaver/",
    mas: MAS.standardChartered,
    remarks: "Insurance and Investment categories\neach qualify for bonus interest for only 6 months",
    history: standChartHistory,
  },
  "trust-bank-signature": {
    name: "Trust Bank (Signature)",
    url: "https://trustbank.sg/savings-account/",
    mas: MAS.trust,
    remarks: "Spending assumes 5 × S$30 transactions if total spend exceeds S$150.",
    history: trustBankSignatureHistory,
  },
  "trust-bank-zen": {
    name: "Trust Bank (Zen)",
    url: "https://trustbank.sg/savings-account/",
    mas: MAS.trust,
    remarks: "Flat 0.4% p.a. on balances up to S$1,200,000",
    history: trustBankZenHistory,
  },
  "trust-bank-flex": {
    name: "Trust Bank (Flex)",
    url: "https://trustbank.sg/trust-plus/",
    mas: MAS.trust,
    remarks:
      "Flex Plan: picks top 3 qualifying bonus scoops.\nScoops: salary $1.5K (+0.45%), 5×$30 spend (+0.20% NTUC/+0.10%), $100K ADB (+0.30%), Invest $20K (+0.70%), ADB increase $3K (+0.20%).\n**Trust+ required (min S$100K).**",
    history: trustBankFlexHistory,
  },
  "dbs-multiplier-account": {
    name: "DBS Multiplier",
    url: "https://www.dbs.com.sg/personal/deposits/bank-earn/multiplier",
    mas: MAS.dbs,
    remarks:
      "Not eligible if you are younger than 18.\nSpending includes credit card / paylah retail spend.\nInsurance premiums and investment contributions are recognised monthly (1/12 of the yearly amount), and only for the 12 months after the transaction (the current cycle).\nInvestments need at least S$100/month (S$1,200/year here), or a S$1,000+ lump sum counted in the month it is invested.",
    history: dbsMultiplierHistory,
  },
  "gxs-savings-account": {
    name: "GXS Savings",
    url: "https://www.gxs.com.sg/savings-account",
    mas: MAS.gxs,
    remarks:
      "Calculated using a 3-month Boost Pocket: 0.88% base + 0.62% bonus = 1.50% p.a. on up to $95,000 (up to 8 pockets; tenures 1/3/4/8/12/18 months, max 2.0% p.a. on 18-month). Remaining balance sits in the Main Account at 0.88% p.a. (Saving Pockets are a limited-time promo and not modelled).\n**Note: The max amount deposited depends on individual (up to $95,000)**\nView other [Notices here](https://www.gxs.com.sg/notices)",
    history: gxsHistory,
  },
  "chocolate-finance": {
    name: "Chocolate Finance",
    url: "https://www.chocolatefinance.com/",
    // Not a MAS-regulated bank, so it has no MAS licence tier.
    remarks:
      "1st 20k 2.2% p.a., next 130k 1.9% p.a.\nAbove the guaranteed 150k is treated as 0% here (not guaranteed; no longer savings).\nTop-Up Programme on the first 150k runs until 30 Jun 2027.\n**Note: This is not a bank**\n[Referral link](https://share.chocolate.app/nxW9/l0tqqxem)",
    history: chocoFinanceHistory,
  },
  "boc-supersaver": {
    name: "BOC SuperSaver",
    url: "https://www.bankofchina.com/sg/bocinfo/bi1/202509/t20250929_25516576.html",
    mas: MAS.boc,
    remarks:
      "This account is valid from 2024-08-01 onwards.\n**Note: You have to link your PayNow to this account to qualify for bonus interest.**",
    history: bocSuperSaverHistory,
  },
  "boc-smartsaver": {
    name: "BOC SmartSaver",
    url: "https://sethisfy.com/boc-smartsaver-getting-up-to-4-60-p-a-with-this-savings-account/",
    mas: MAS.boc,
    remarks:
      "Prevailing 0.10%, Card S$750 +0.60% / S$2.5K +0.90%, Salary S$3K +0.50%, 3×Bill +0.10%, Insurance +3.00%. Max 1.60% on S$100K (4.60% with insurance).",
    history: bocSmartSaverHistory,
  },
  "maybank-saveup": {
    name: "Maybank SaveUp",
    url: "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
    mas: MAS.maybank,
    remarks:
      "Flat tiered rates: 0.1875% (first $3K), 0.25% (next $47K), 0.3125% (above $50K).\nNo more category-based bonus system.",
    history: maybankSaveUpHistory,
  },
  "maybank-isavvy": {
    name: "Maybank iSAVvy",
    url: "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
    mas: MAS.maybank,
    remarks:
      "Flat tiered rates (non-additive): 0.1875% (<$5K), 0.30% ($5K–$50K), 0.38% (≥$50K).\nRates effective from 25 November 2026.",
    history: maybankIsavvyHistory,
  },
  "maybank-isavvy-plus": {
    name: "Maybank iSAVvy Plus",
    url: "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
    mas: MAS.maybank,
    remarks:
      "Flat tiered base rates: 0.1875% (<$5K), 0.30% ($5K–$50K), 0.38% (≥$50K).\nRates effective from 25 November 2026.\n+1.52% p.a. bonus paid every 6 months if ADB increases each month (not included in the estimate).",
    history: maybankIsavvyPlusHistory,
  },
  "citi-wealth-first-account": {
    name: "Citi Wealth First",
    url: "https://www.citibank.com.sg/personal-banking/deposits/citi-wealth-first-saving-account",
    mas: MAS.citi,
    remarks:
      "Only Citigold and above members above 18 years old can access this perk (IE: more than 250k avg balance)\nBonus interest capped at first $250k (Citigold tier).\n*Assumes Citigold tier. Citi Private clients enjoy higher rates (capped at first $500k).",
    history: citiHistory,
  },
  "citi-interest-booster-account": {
    name: "Citi Interest Booster",
    url: "https://www1.citibank.com.sg/wealth-management/citi-plus/citi-interest-booster-account",
    mas: MAS.citi,
    remarks:
      "Open to anyone 18+ via Citi Plus (no Citigold requirement).\nBase 1.5% on first $50K (0.01% above).\nBonus missions (capped at first $50K): Spend $500 +0.2%, Invest $1K +0.6%, Insurance $5K +0.6%, Home loan $500K +0.8%, ADB +$1.5K +0.2%, birthday month +0.1%.\nMax 4.0% p.a.",
    history: citiInterestBoosterHistory,
  },
  "hsbc-everyday-global": {
    name: "HSBC Everyday Global",
    url: "https://www.hsbc.com.sg/accounts/products/everyday-global/",
    mas: MAS.hsbc,
    remarks:
      "HSBC Rewards+ (from 1 Nov 2026, sole-name SGD EGA): +1.50% salary ≥S$5K, +0.25% spend ≥S$1K, +1.50% invest ≥S$50K, +1.50% insurance ≥S$12K/yr, +1.25% new home loan ≥S$500K.\nBase 0.01% applies to the whole balance; boosted rates are capped at the first S$100K.\nMax 6.01% p.a.\nExcludes fresh-funds promotions (e.g. up to 2.10% p.a. for Dec 2026–Mar 2027), which require incremental ADB and registration.\nView [Rewards+ details](https://www.hsbc.com.sg/accounts/rewardsplus/)",
    history: hsbcEgaHistory,
  },
  "cimb-fastsaver": {
    name: "CIMB FastSaver",
    url: "https://www.cimb.com.sg/en/personal/banking-with-us/accounts/savings-accounts/cimb-fastsaver-account.html",
    mas: MAS.cimb,
    remarks:
      "Prevailing tiers: 0.50% (first $25K), 1.08% (next $25K), 1.58% (next $25K), 0.50% (above $75K).\n+0.50% salary ≥S$1,000 (GIRO alternative not modelled) and +1.00% on CIMB Visa Signature spend ≥S$800, both on the first $25K (max 2.00% p.a.).\nExcludes the time-limited fresh-funds bonus (up to 1.30% p.a.; 3.30% headline).\nMinimum age 16 and S$1,000 initial deposit.",
    history: cimbFastSaverHistory,
  },
};

/**
 * Auto-detect which Profile fields a bank's interest function reads.
 *
 * Uses a Proxy that records every property access while feeding values
 * that maximise bonus branches (Infinity for numbers, true for booleans).
 * This ensures we capture optional criteria that only activate above
 * certain thresholds (e.g. Insurance > $150k, Spending >= $750).
 */
function deriveFactors(interestFn: InterestFn): string[] {
  const accessed = new Set<string>();

  const proxy = new Proxy({} as Profile, {
    get(_target, prop: string) {
      if (prop === "then" || typeof prop === "symbol") return undefined;
      accessed.add(prop);
      // Booleans → true, everything else → Infinity to trigger all branches
      const fieldValue = FIELDS.find((v) => v.key === prop);

      if (!fieldValue) throw new Error("invalid field");
      if (fieldValue.isBoolean) return true
      return Infinity;
    },
  });

  try {
    interestFn(proxy);
  } catch {
    // If Infinity breaks something, we still captured the field accesses
  }

  return [...accessed]
    .map((f) => FIELDS.find((v) => v.key === f)?.label ?? "")
    .filter(Boolean)
    .sort();
}


// Auto-derive factors for every bank from its interest function
for (const bank of Object.values(banks)) {
  const latest = deriveCurrentFromHistory(bank.history);
  bank.factors = deriveFactors(latest.interestFn);
}

/** All bank slugs in registry order. */
export const BANK_SLUGS = Object.keys(banks);

/**
 * True when an account's interest depends on the profile's age.
 *
 * Derived from the auto-detected factors so newly age-gated accounts are
 * picked up without a separate registry.
 */
export function isAgeDependent(slug: string): boolean {
  return (banks[slug]?.factors ?? []).includes("Age");
}
