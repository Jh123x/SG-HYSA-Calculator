import { describe, it, expect } from "vitest";
import { bankRegistry } from "@/banks";
import { MAS_BANKING_TIERS } from "@/types/mas";
import {
  LICENCE_TIERS,
  TIER_DESCRIPTIONS,
  TIER_ROWS,
  banksByPrimaryTier,
  banksWithAdditionalTier,
  nonBankAccounts,
} from "./masTiers";

describe("MAS tier guide data", () => {
  it("describes every MAS banking tier", () => {
    for (const tier of MAS_BANKING_TIERS) {
      expect(TIER_DESCRIPTIONS[tier].length, tier).toBeGreaterThan(20);
    }
  });

  it("includes Not a bank as the final tier row", () => {
    expect(TIER_ROWS[TIER_ROWS.length - 1]).toBe("Not a bank");
    expect(TIER_ROWS).toHaveLength(LICENCE_TIERS.length + 1);
  });

  it("groups every tracked account into a bank under one primary tier or the non-bank group", () => {
    const primaryAccounts = LICENCE_TIERS.reduce(
      (total, tier) =>
        total +
        banksByPrimaryTier[tier].reduce(
          (count, bank) => count + bank.accounts.length,
          0,
        ),
      0,
    );
    expect(primaryAccounts + nonBankAccounts.length).toBe(
      bankRegistry.accounts.length,
    );
  });

  it("does not duplicate a bank across primary tiers", () => {
    const institutions = LICENCE_TIERS.flatMap((tier) =>
      banksByPrimaryTier[tier].map((bank) => bank.institution),
    );
    expect(new Set(institutions).size).toBe(institutions.length);
  });

  it("groups multiple accounts from the same bank under one bank row", () => {
    const boc = banksByPrimaryTier["Qualifying Full Bank"].find(
      (bank) => bank.institution === "Bank of China Limited",
    );
    expect(boc?.accounts.map((account) => account.slug)).toEqual(
      expect.arrayContaining(["boc-supersaver", "boc-smartsaver"]),
    );

    const trust = banksByPrimaryTier["Full Bank"].find(
      (bank) => bank.institution === "Trust Bank Singapore Limited",
    );
    expect(trust?.accounts).toHaveLength(3);
  });

  it("uses account-specific icons where a product has its own brand", () => {
    const dbs = banksByPrimaryTier["Local Bank"].find(
      (bank) => bank.institution === "DBS Bank Ltd.",
    );
    expect(
      dbs?.accounts.find((account) => account.slug === "posb-savings-account")
        ?.icon,
    ).toMatch(/posb-savings\/logo\.webp$/);
  });

  it("places CIMB in the Full Bank tier at bank level", () => {
    expect(banksByPrimaryTier["Full Bank"].map((bank) => bank.label)).toContain(
      "CIMB",
    );
  });

  it("lists each SGS Primary Dealer bank once as an additional status", () => {
    const sgsBanks = banksWithAdditionalTier["SGS Primary Dealer"];
    expect(sgsBanks.map((bank) => bank.label)).toEqual(
      expect.arrayContaining([
        "DBS",
        "OCBC",
        "UOB",
        "Standard Chartered",
        "Bank of China",
      ]),
    );
    expect(
      sgsBanks.filter((bank) => bank.label === "Bank of China"),
    ).toHaveLength(1);
    expect(sgsBanks.some((bank) => bank.label === "CIMB")).toBe(false);
  });

  it("places Chocolate Finance in the non-bank group", () => {
    expect(nonBankAccounts.map((account) => account.slug)).toContain(
      "chocolate-finance",
    );
  });

  it("has an icon path for every tracked bank and non-bank provider", () => {
    for (const tier of LICENCE_TIERS) {
      for (const bank of banksByPrimaryTier[tier]) {
        expect(bank.icon, bank.label).toMatch(/logo\.(webp|svg)$/);
      }
    }

    for (const account of nonBankAccounts) {
      expect(account.icon, account.slug).toMatch(/logo\.(webp|svg)$/);
    }
  });
});
