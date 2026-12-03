import { describe, it, expect } from "vitest";
import {
  jaro,
  jaroWinkler,
  findClosestAccount,
  findClosestInstitution,
  findClosestLegacyAccount,
} from "./fuzzyMatch";
import { bankRegistry } from "@/banks";

// ── jaro ─────────────────────────────────────────────────────────────

describe("jaro", () => {
  it("identical strings → 1", () => {
    expect(jaro("uob-one-account", "uob-one-account")).toBe(1);
  });

  it("completely different → 0", () => {
    expect(jaro("abc", "xyz")).toBe(0);
  });

  it("empty string → 0", () => {
    expect(jaro("abc", "")).toBe(0);
    expect(jaro("", "abc")).toBe(0);
    expect(jaro("", "")).toBe(1); // both empty → identical
  });

  it("single char vs single char match", () => {
    expect(jaro("a", "a")).toBe(1);
    expect(jaro("a", "b")).toBe(0);
  });

  it("known example: MARTHA vs MARHTA", () => {
    // All 6 chars match within window, 1 transposition (T↔H).
    // Jaro = (6/6 + 6/6 + (6-1)/6) / 3 = 17/18 ≈ 0.9444
    const score = jaro("MARTHA", "MARHTA");
    expect(score).toBeCloseTo(0.9444, 3);
  });
});

// ── jaroWinkler ──────────────────────────────────────────────────────

describe("jaroWinkler", () => {
  it("identical strings → 1", () => {
    expect(jaroWinkler("uob-one", "uob-one")).toBe(1);
  });

  it("prefix boost: MARTHA vs MARHTA", () => {
    // Jaro ≈ 0.9444, prefix "MAR" = 3, boost = 3*0.1*(1-0.9444) ≈ 0.0167
    // Winkler ≈ 0.9444 + 0.0167 ≈ 0.961
    const score = jaroWinkler("MARTHA", "MARHTA");
    expect(score).toBeCloseTo(0.961, 2);
  });

  it("UOB → uob-one-account (the core use case)", () => {
    const score = jaroWinkler("uob", "uob-one-account");
    // Full prefix "uob" (3 chars) → strong boost
    expect(score).toBeGreaterThan(0.7);
  });

  it("UOB → / (should score near zero)", () => {
    const score = jaroWinkler("uob", "/");
    expect(score).toBe(0);
  });

  it("uob → ocbc-360-account (no prefix, should score low)", () => {
    const score = jaroWinkler("uob", "ocbc-360-account");
    expect(score).toBeLessThan(0.7);
  });

  it("case insensitive prefix boost", () => {
    const upper = jaroWinkler("UOB", "uob-one-account");
    const lower = jaroWinkler("uob", "uob-one-account");
    expect(upper).toBe(lower);
  });

  it("partial prefix: uob-on → uob-one-account", () => {
    const score = jaroWinkler("uob-on", "uob-one-account");
    expect(score).toBeGreaterThan(0.75);
  });
});

// ── findClosestInstitution ──────────────────────────────────────────

describe("findClosestInstitution", () => {
  it("empty query → null", () => {
    expect(findClosestInstitution("")).toBeNull();
  });

  it("bank route segments and aliases", () => {
    expect(findClosestInstitution("uob")?.institution.routeSegment).toBe("uob");
    expect(findClosestInstitution("dbs")?.institution.routeSegment).toBe("dbs");
    expect(findClosestInstitution("ocbc")?.institution.routeSegment).toBe("ocbc");
    expect(findClosestInstitution("gxs")?.institution.routeSegment).toBe("gxs");
    expect(findClosestInstitution("citi")?.institution.routeSegment).toBe(
      "citibank",
    );
    expect(findClosestInstitution("mari")?.institution.routeSegment).toBe(
      "maribank",
    );
    expect(findClosestInstitution("choco")?.institution.routeSegment).toBe(
      "chocolate",
    );
  });

  it("matches a legacy account slug to its bank", () => {
    expect(
      findClosestInstitution("uob-one-account")?.institution.routeSegment,
    ).toBe("uob");
    expect(
      findClosestInstitution("trust-bank-signature")?.institution.routeSegment,
    ).toBe("trust");
  });

  it("gibberish → null (below threshold)", () => {
    expect(findClosestInstitution("xyznothing")).toBeNull();
  });
});

// ── findClosestAccount ────────────────────────────────────────────────

describe("findClosestAccount", () => {
  const uob = bankRegistry.getInstitution("uob")!;

  it("matches the new account route segment", () => {
    expect(findClosestAccount(uob, "one-account")?.account.routeSegment).toBe(
      "one-account",
    );
    expect(findClosestAccount(uob, "one")?.account.routeSegment).toBe(
      "one-account",
    );
  });

  it("matches a typo in the account segment", () => {
    expect(findClosestAccount(uob, "one-acount")?.account.routeSegment).toBe(
      "one-account",
    );
  });

  it("gibberish → null", () => {
    expect(findClosestAccount(uob, "xyznothing")).toBeNull();
  });
});

// ── findClosestLegacyAccount ──────────────────────────────────────────

describe("findClosestLegacyAccount", () => {
  it("finds the bank first, then the account", () => {
    expect(findClosestLegacyAccount("uob-one-account")?.account.slug).toBe(
      "uob-one-account",
    );
    expect(
      findClosestLegacyAccount("trust-bank-signature")?.account.slug,
    ).toBe("trust-bank-signature");
    expect(
      findClosestLegacyAccount("chocolate-finance")?.account.slug,
    ).toBe("chocolate-finance");
  });

  it("fuzzy-matches a typo in an old-format slug", () => {
    expect(findClosestLegacyAccount("uob-on-account")?.account.slug).toBe(
      "uob-one-account",
    );
  });

  it("gibberish → null", () => {
    expect(findClosestLegacyAccount("xyznothing")).toBeNull();
  });
});
