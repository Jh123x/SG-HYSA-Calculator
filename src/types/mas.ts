/**
 * MAS Financial Institutions Directory (FID) banking licence types/statuses.
 *
 * Source: https://eservices.mas.gov.sg/fid (Banking sector). The values match
 * the directory's "Licence Type/Status" filters exactly so the badge labels
 * stay consistent with MAS terminology.
 */
export const MAS_BANKING_TIERS = [
  "Local Bank",
  "Qualifying Full Bank",
  "Full Bank",
  "Wholesale Bank",
  "Merchant Bank",
  "Finance Company",
  "Representative Office (Banking)",
  "Financial Holding Company (Banking)",
  "SGS Primary Dealer",
] as const;

export type MasBankingTier = (typeof MAS_BANKING_TIERS)[number];

/**
 * A tracked bank's registration in the MAS Financial Institutions Directory.
 *
 * Only banks that appear in the directory should have one of these. Products
 * from non-bank providers (e.g. Chocolate Finance) leave it undefined.
 */
export interface MasRegistration {
  /** Primary banking licence type — the tier shown on the rate card. */
  tier: MasBankingTier;
  /** Exact institution name in the MAS Financial Institutions Directory. */
  institution: string;
  /** MAS FID detail page for the institution. */
  url: string;
  /** Other MAS licence types/statuses held by the same institution. */
  also?: MasBankingTier[];
}
