import type { MasBankingTier } from "../types/mas";

/**
 * Badge colours per MAS banking licence tier.
 *
 * Tiers are not ranked — the colours only make the different licence types
 * distinguishable on the dark card background.
 */
export const MAS_TIER_COLORS: Record<MasBankingTier, string> = {
  "Local Bank": "#a78bfa",
  "Qualifying Full Bank": "#67b8f7",
  "Full Bank": "#56d470",
  "Wholesale Bank": "#f5a623",
  "Merchant Bank": "#ff6b4a",
  "Finance Company": "#f472b6",
  "Representative Office (Banking)": "#94a3b8",
  "Financial Holding Company (Banking)": "#c4b5fd",
  "SGS Primary Dealer": "#f7c948",
};
