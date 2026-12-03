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
