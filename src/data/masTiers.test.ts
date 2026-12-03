import { describe, it, expect } from "vitest";
import { banks } from "./banks";
import { MAS_BANKING_TIERS } from "../types/mas";
import {
  TIER_DESCRIPTIONS,
  accountsByPrimaryTier,
  accountsWithAdditionalTier,
  nonBankAccounts,
} from "./masTiers";

describe("MAS tier guide data", () => {
  it("describes every MAS banking tier", () => {
    for (const tier of MAS_BANKING_TIERS) {
      expect(TIER_DESCRIPTIONS[tier].length, tier).toBeGreaterThan(20);
    }
  });

  it("places every tracked account in exactly one primary tier or the non-bank group", () => {
    const primaryCount = MAS_BANKING_TIERS.reduce(
      (total, tier) => total + accountsByPrimaryTier[tier].length,
      0,
    );
    expect(primaryCount + nonBankAccounts.length).toBe(
      Object.keys(banks).length,
    );
  });

  it("places CIMB in the Full Bank tier", () => {
    expect(
      accountsByPrimaryTier["Full Bank"].map((account) => account.slug),
    ).toContain("cimb-fastsaver");
  });

  it("lists the SGS Primary Dealer institutions as an additional status", () => {
    const slugs = accountsWithAdditionalTier["SGS Primary Dealer"].map(
      (account) => account.slug,
    );
    expect(slugs).toEqual(
      expect.arrayContaining([
        "dbs-multiplier-account",
        "ocbc-360-account",
        "uob-one-account",
        "standard-chartered-bonus-saver",
        "boc-supersaver",
        "boc-smartsaver",
      ]),
    );
  });

  it("places Chocolate Finance in the non-bank group", () => {
    expect(nonBankAccounts.map((account) => account.slug)).toContain(
      "chocolate-finance",
    );
  });
});
