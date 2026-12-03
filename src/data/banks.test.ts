import { describe, it, expect } from "vitest";
import { banks } from "./banks";
import {
  MAS_BANKING_TIERS,
  type MasBankingTier,
} from "../types/mas";

/**
 * Expected MAS Financial Institutions Directory tier per tracked product.
 * Source: https://eservices.mas.gov.sg/fid (retrieved 3 Dec 2026).
 */
const EXPECTED_TIERS: Record<string, MasBankingTier> = {
  "uob-one-account": "Local Bank",
  "ocbc-360-account": "Local Bank",
  "mari-savings-account": "Local Bank",
  "standard-chartered-bonus-saver": "Qualifying Full Bank",
  "trust-bank-signature": "Full Bank",
  "trust-bank-zen": "Full Bank",
  "trust-bank-flex": "Full Bank",
  "dbs-multiplier-account": "Local Bank",
  "gxs-savings-account": "Local Bank",
  "boc-supersaver": "Qualifying Full Bank",
  "boc-smartsaver": "Qualifying Full Bank",
  "maybank-saveup": "Qualifying Full Bank",
  "maybank-isavvy": "Qualifying Full Bank",
  "maybank-isavvy-plus": "Qualifying Full Bank",
  "citi-wealth-first-account": "Qualifying Full Bank",
  "citi-interest-booster-account": "Qualifying Full Bank",
  "hsbc-everyday-global": "Qualifying Full Bank",
  "cimb-fastsaver": "Full Bank",
};

describe("MAS registrations", () => {
  it("maps every MAS-regulated tracked bank to its FID tier", () => {
    for (const [slug, tier] of Object.entries(EXPECTED_TIERS)) {
      expect(banks[slug]?.mas?.tier, slug).toBe(tier);
    }
  });

  it("leaves non-bank providers without a MAS tier", () => {
    expect(banks["chocolate-finance"]?.mas).toBeUndefined();
  });

  it("has badge data for every tracked bank option", () => {
    for (const [slug, bank] of Object.entries(banks)) {
      if (slug === "chocolate-finance") {
        // Non-bank providers get the red "Not a bank" badge instead.
        expect(bank.mas, slug).toBeUndefined();
      } else {
        expect(bank.mas, slug).toBeDefined();
      }
    }
  });

  it("uses only valid MAS banking tiers", () => {
    for (const [slug, bank] of Object.entries(banks)) {
      if (!bank.mas) continue;
      expect(MAS_BANKING_TIERS, slug).toContain(bank.mas.tier);
      for (const tier of bank.mas.also ?? []) {
        expect(MAS_BANKING_TIERS, slug).toContain(tier);
      }
    }
  });

  it("links every registration to the MAS FID detail page", () => {
    for (const [slug, bank] of Object.entries(banks)) {
      if (!bank.mas) continue;
      expect(bank.mas.url, slug).toMatch(
        /^https:\/\/eservices\.mas\.gov\.sg\/fid\/institution\/detail\//,
      );
    }
  });
});
