import { describe, it, expect } from "vitest";
import { bankRegistry } from "./index";
import { Account } from "./core/account";
import { AccountInfo } from "./core/account_info";
import { Bank } from "./core/bank";
import { BankInfo } from "./core/bank_info";
import { FinancialInstitution } from "./core/financial_institution";
import { InstitutionInfo } from "./core/institution_info";
import { RateSnapshot } from "./core/rate_snapshot";
import { MAS_BANKING_TIERS, type MasBankingTier } from "@/types/mas";

/**
 * Expected MAS Financial Institutions Directory tier per tracked product.
 * Source: https://eservices.mas.gov.sg/fid (retrieved 3 Dec 2026).
 */
const EXPECTED_TIERS: Record<string, MasBankingTier> = {
  "uob-one-account": "Local Bank",
  "uob-stash-account": "Local Bank",
  "ocbc-360-account": "Local Bank",
  "ocbc-savings-account": "Local Bank",
  "mari-savings-account": "Local Bank",
  "standard-chartered-bonus-saver": "Qualifying Full Bank",
  "trust-bank-signature": "Full Bank",
  "trust-bank-zen": "Full Bank",
  "trust-bank-flex": "Full Bank",
  "dbs-multiplier-account": "Local Bank",
  "posb-savings-account": "Local Bank",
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
  "cimb-starsaver": "Full Bank",
  "rhb-high-yield-savings-plus": "Full Bank",
  "hl-bank-isavings": "Full Bank",
  "hong-leong-finance-premium-saver": "Finance Company",
  "singfinance-gosavers": "Finance Company",
  "singapura-finance-vivid-savings": "Finance Company",
};

const EXPECTED_ACCOUNT_ORDER = [
  "uob-one-account",
  "uob-stash-account",
  "ocbc-360-account",
  "ocbc-savings-account",
  "mari-savings-account",
  "standard-chartered-bonus-saver",
  "trust-bank-signature",
  "trust-bank-zen",
  "trust-bank-flex",
  "dbs-multiplier-account",
  "posb-savings-account",
  "gxs-savings-account",
  "chocolate-finance",
  "boc-supersaver",
  "boc-smartsaver",
  "maybank-saveup",
  "maybank-isavvy",
  "maybank-isavvy-plus",
  "citi-wealth-first-account",
  "citi-interest-booster-account",
  "hsbc-everyday-global",
  "cimb-fastsaver",
  "cimb-starsaver",
  "rhb-high-yield-savings-plus",
  "hl-bank-isavings",
  "hong-leong-finance-premium-saver",
  "singfinance-gosavers",
  "singapura-finance-vivid-savings",
];

describe("Bank registry", () => {
  it("keeps the internal account slugs in display order", () => {
    expect(bankRegistry.accountSlugs).toEqual(EXPECTED_ACCOUNT_ORDER);
  });

  it("groups every account under exactly one institution", () => {
    for (const account of bankRegistry.accounts) {
      expect(
        bankRegistry.getInstitutionForAccount(account.slug),
        account.slug,
      ).toBeDefined();
    }
    expect(bankRegistry.accounts).toHaveLength(EXPECTED_ACCOUNT_ORDER.length);
  });

  it("groups multi-account banks under one institution", () => {
    const institutionIds = ["boc-supersaver", "boc-smartsaver"].map(
      (slug) => bankRegistry.getInstitutionForAccount(slug)?.id,
    );
    expect(institutionIds).toEqual(["boc", "boc"]);

    expect(
      bankRegistry.getInstitution("maybank")?.accounts.map((a) => a.slug),
    ).toEqual(["maybank-saveup", "maybank-isavvy", "maybank-isavvy-plus"]);

    expect(
      bankRegistry.getInstitution("uob")?.accounts.map((a) => a.slug),
    ).toEqual(["uob-one-account", "uob-stash-account"]);

    expect(
      bankRegistry.getInstitution("ocbc")?.accounts.map((a) => a.slug),
    ).toEqual(["ocbc-360-account", "ocbc-savings-account"]);

    expect(
      bankRegistry.getInstitution("dbs")?.accounts.map((a) => a.slug),
    ).toEqual(["dbs-multiplier-account", "posb-savings-account"]);

    expect(
      bankRegistry.getInstitution("cimb")?.accounts.map((a) => a.slug),
    ).toEqual(["cimb-fastsaver", "cimb-starsaver"]);
  });

  it("lets an account override its institution's logo", () => {
    expect(
      bankRegistry.requireAccount("posb-savings-account").logo,
    ).toMatch(/posb-savings\/logo\.webp$/);
    expect(
      bankRegistry.requireAccount("dbs-multiplier-account").logo,
    ).toBeUndefined();
  });

  it("models non-bank providers separately from banks", () => {
    const chocolate = bankRegistry.getInstitution("chocolate-finance");
    expect(chocolate).toBeDefined();
    expect(chocolate instanceof Bank).toBe(false);
    expect(chocolate?.mas).toBeUndefined();
  });

  it("stores every entity as a class instance", () => {
    for (const institution of bankRegistry.institutions) {
      expect(institution).toBeInstanceOf(FinancialInstitution);

      if (institution instanceof Bank) {
        expect(institution.info).toBeInstanceOf(BankInfo);
      } else {
        expect(institution.info).toBeInstanceOf(InstitutionInfo);
      }

      for (const account of institution.accounts) {
        expect(account).toBeInstanceOf(Account);
        expect(account.info).toBeInstanceOf(AccountInfo);
        for (const snapshot of account.history) {
          expect(snapshot).toBeInstanceOf(RateSnapshot);
        }
      }
    }
  });

  it("builds canonical bank and account routes", () => {
    const expected: Record<string, string> = {
      "uob-one-account": "/bank/uob/one-account",
      "uob-stash-account": "/bank/uob/stash-account",
      "ocbc-360-account": "/bank/ocbc/360-account",
      "ocbc-savings-account": "/bank/ocbc/savings-account",
      "posb-savings-account": "/bank/dbs/posb-savings-account",
      "mari-savings-account": "/bank/maribank/savings-account",
      "trust-bank-signature": "/bank/trust/signature",
      "citi-wealth-first-account": "/bank/citibank/wealth-first-account",
      "chocolate-finance": "/bank/chocolate/savings",
    };

    for (const [slug, path] of Object.entries(expected)) {
      expect(bankRegistry.getAccountPath(slug), slug).toBe(path);
    }

    expect(bankRegistry.getInstitutionPath(bankRegistry.getInstitution("uob")!)).toBe(
      "/bank/uob",
    );
  });

  it("resolves bank and account route segments", () => {
    expect(bankRegistry.getInstitutionByRouteSegment("uob")?.id).toBe("uob");
    expect(bankRegistry.getInstitutionByRouteSegment("chocolate")?.id).toBe(
      "chocolate-finance",
    );
    expect(
      bankRegistry.getAccountByPath("uob", "one-account")?.slug,
    ).toBe("uob-one-account");
    expect(bankRegistry.getAccountByPath("uob", "missing")).toBeUndefined();
  });

  it("gives every institution a description and route segment", () => {
    for (const institution of bankRegistry.institutions) {
      expect(institution.description.length, institution.id).toBeGreaterThan(20);
      expect(institution.routeSegment.length, institution.id).toBeGreaterThan(0);
    }
  });

  it("requires a MAS registration for every bank", () => {
    for (const institution of bankRegistry.institutions) {
      if (institution instanceof Bank) {
        expect(institution.mas, institution.id).toBeDefined();
      }
    }
  });
});

describe("MAS registrations", () => {
  it("maps every MAS-regulated tracked account to its FID tier", () => {
    for (const [slug, tier] of Object.entries(EXPECTED_TIERS)) {
      expect(
        bankRegistry.getInstitutionForAccount(slug)?.mas?.tier,
        slug,
      ).toBe(tier);
    }
  });

  it("leaves non-bank providers without a MAS tier", () => {
    expect(
      bankRegistry.getInstitutionForAccount("chocolate-finance")?.mas,
    ).toBeUndefined();
  });

  it("has badge data for every tracked account", () => {
    for (const slug of bankRegistry.accountSlugs) {
      const institution = bankRegistry.getInstitutionForAccount(slug);
      if (slug === "chocolate-finance") {
        // Non-bank providers get the red "Not a bank" badge instead.
        expect(institution?.mas, slug).toBeUndefined();
      } else {
        expect(institution?.mas, slug).toBeDefined();
      }
    }
  });

  it("uses only valid MAS banking tiers", () => {
    for (const institution of bankRegistry.institutions) {
      if (!institution.mas) continue;
      expect(MAS_BANKING_TIERS, institution.id).toContain(
        institution.mas.tier,
      );
      for (const tier of institution.mas.also ?? []) {
        expect(MAS_BANKING_TIERS, institution.id).toContain(tier);
      }
    }
  });

  it("links every registration to the MAS FID detail page", () => {
    for (const institution of bankRegistry.institutions) {
      if (!institution.mas) continue;
      expect(institution.mas.url, institution.id).toMatch(
        /^https:\/\/eservices\.mas\.gov\.sg\/fid\/institution\/detail\//,
      );
    }
  });
});
