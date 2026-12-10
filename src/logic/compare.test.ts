import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bankRegistry } from "@/banks";
import { NewProfile } from "@/types/profile";
import {
  buildComparison,
  currentRatesForProfile,
  defaultComparePair,
  formatCompareDate,
  resolveComparePair,
  SCORE_PARTS,
  scoreAccount,
  scoreLabel,
} from "./compare";

beforeEach(() => {
  // Keep history-derived "recent changes" deterministic.
  vi.setSystemTime(new Date("2026-12-04T12:00:00+08:00"));
});

afterEach(() => {
  vi.useRealTimers();
});

const profile = NewProfile({
  Savings: 50_000,
  Age: 30,
  Salary: 5_000,
  Spending: 1_000,
  GiroTransactions: 3,
});

describe("scoreAccount", () => {
  it("awards the full 100 when every component is maxed out", () => {
    const score = scoreAccount({
      eir: 4,
      benchmarkEir: 4,
      conditionFit: 1,
      conditionCount: 0,
      recentChanges: 0,
      isMasRegulated: true,
    });

    expect(score).toEqual({
      rate: 60,
      fit: 15,
      simplicity: 10,
      stability: 10,
      protection: 5,
      total: 100,
    });
  });

  it("ranks a higher EIR above a lower one", () => {
    const high = scoreAccount({
      eir: 4,
      benchmarkEir: 4,
      conditionFit: 1,
      conditionCount: 0,
      recentChanges: 0,
      isMasRegulated: true,
    });
    const low = scoreAccount({
      eir: 2,
      benchmarkEir: 4,
      conditionFit: 1,
      conditionCount: 0,
      recentChanges: 0,
      isMasRegulated: true,
    });

    expect(high.rate).toBe(60);
    expect(low.rate).toBe(30);
    expect(high.total).toBeGreaterThan(low.total);
  });

  it("clamps the interest component at the best available rate", () => {
    const score = scoreAccount({
      eir: 8,
      benchmarkEir: 4,
      conditionFit: 1,
      conditionCount: 0,
      recentChanges: 0,
      isMasRegulated: true,
    });
    expect(score.rate).toBe(60);
    expect(score.total).toBe(100);
  });

  it("rewards a profile that captures more of the available bonus", () => {
    const met = scoreAccount({
      eir: 2,
      benchmarkEir: 2,
      conditionFit: 1,
      conditionCount: 3,
      recentChanges: 2,
      isMasRegulated: true,
    });
    const partlyMet = scoreAccount({
      eir: 2,
      benchmarkEir: 2,
      conditionFit: 0.4,
      conditionCount: 3,
      recentChanges: 2,
      isMasRegulated: true,
    });

    expect(met.fit).toBe(15);
    expect(partlyMet.fit).toBe(6);
    expect(met.total).toBeGreaterThan(partlyMet.total);
  });

  it("rewards fewer conditions and fewer recent changes", () => {
    const simple = scoreAccount({
      eir: 2,
      benchmarkEir: 2,
      conditionFit: 0.5,
      conditionCount: 1,
      recentChanges: 1,
      isMasRegulated: true,
    });
    const complex = scoreAccount({
      eir: 2,
      benchmarkEir: 2,
      conditionFit: 0.5,
      conditionCount: 6,
      recentChanges: 6,
      isMasRegulated: true,
    });

    expect(simple.simplicity).toBeGreaterThan(complex.simplicity);
    expect(simple.stability).toBeGreaterThan(complex.stability);
  });

  it("scores a non-bank provider lower on protection", () => {
    const bank = scoreAccount({
      eir: 2,
      benchmarkEir: 2,
      conditionFit: 1,
      conditionCount: 0,
      recentChanges: 0,
      isMasRegulated: true,
    });
    const nonBank = scoreAccount({
      eir: 2,
      benchmarkEir: 2,
      conditionFit: 1,
      conditionCount: 0,
      recentChanges: 0,
      isMasRegulated: false,
    });

    expect(bank.protection).toBe(5);
    expect(nonBank.protection).toBe(0);
    expect(bank.total - nonBank.total).toBe(5);
  });

  it("never exceeds 100 or falls below zero", () => {
    const absurd = scoreAccount({
      eir: Number.POSITIVE_INFINITY,
      benchmarkEir: 1,
      conditionFit: Number.POSITIVE_INFINITY,
      conditionCount: -10,
      recentChanges: -10,
      isMasRegulated: true,
    });

    expect(absurd.total).toBeLessThanOrEqual(100);
    expect(absurd.total).toBeGreaterThanOrEqual(0);

    const empty = scoreAccount({
      eir: 0,
      benchmarkEir: 0,
      conditionFit: 0,
      conditionCount: 10,
      recentChanges: 10,
      isMasRegulated: false,
    });
    expect(empty.total).toBe(0);
  });

  it("declares a component for each weight", () => {
    expect(SCORE_PARTS.map((part) => part.key)).toEqual([
      "rate",
      "fit",
      "simplicity",
      "stability",
      "protection",
    ]);
    expect(SCORE_PARTS.reduce((total, part) => total + part.max, 0)).toBe(100);
  });
});

describe("currentRatesForProfile", () => {
  it("returns a finite EIR for every account and the max as benchmark", () => {
    const rates = currentRatesForProfile(profile);

    expect(rates.eirs.size).toBe(bankRegistry.accounts.length);
    for (const eir of rates.eirs.values()) {
      expect(Number.isFinite(eir)).toBe(true);
      expect(eir).toBeGreaterThanOrEqual(0);
    }

    const max = Math.max(...rates.eirs.values());
    expect(rates.benchmarkEir).toBe(max);
    expect(rates.benchmarkEir).toBeGreaterThan(0);
  });

  it("returns a zero benchmark for an empty profile", () => {
    const rates = currentRatesForProfile(NewProfile({}));
    expect(rates.benchmarkEir).toBe(0);
    expect([...rates.eirs.values()].every((eir) => eir === 0)).toBe(true);
  });
});

describe("buildComparison", () => {
  it("builds two account summaries with scores and paths", () => {
    const result = buildComparison(
      ["ocbc-360-account", "uob-one-account"],
      profile,
    );

    expect(result.accounts).toHaveLength(2);
    for (const account of result.accounts) {
      expect(account.accountPath.startsWith("/bank/")).toBe(true);
      expect(account.institutionPath.startsWith("/bank/")).toBe(true);
      expect(account.conditions).not.toContain("Savings");
      expect(account.score.total).toBeGreaterThanOrEqual(0);
      expect(account.score.total).toBeLessThanOrEqual(100);
      expect(account.eir).toBeGreaterThanOrEqual(0);
    }

    expect(result.winner.score.total).toBeGreaterThanOrEqual(
      result.runnerUp.score.total,
    );
    expect(result.margin).toBeGreaterThanOrEqual(0);
  });

  it("flags a non-bank provider and gives it no protection points", () => {
    const result = buildComparison(
      ["chocolate-finance", "uob-stash-account"],
      profile,
    );
    const chocolate = result.accounts.find(
      (account) => account.slug === "chocolate-finance",
    );

    expect(chocolate?.isMasRegulated).toBe(false);
    expect(chocolate?.mas).toBeUndefined();
    expect(chocolate?.score.protection).toBe(0);
  });

  it("does not award condition-fit points when an age gate is unmet", () => {
    const noAge = NewProfile({ Savings: 50_000 });
    const result = buildComparison(
      ["dbs-multiplier-account", "uob-stash-account"],
      noAge,
    );
    const dbs = result.accounts.find(
      (account) => account.slug === "dbs-multiplier-account",
    );
    const stash = result.accounts.find(
      (account) => account.slug === "uob-stash-account",
    );

    expect(dbs?.eir).toBe(0);
    expect(dbs?.conditionFit).toBe(0);
    expect(stash?.eir).toBeGreaterThan(0);
    expect(stash?.conditionFit).toBe(1);
  });

  it("marks an account with no bonus conditions as fully met", () => {
    const result = buildComparison(
      ["uob-stash-account", "ocbc-360-account"],
      profile,
    );
    const stash = result.accounts.find(
      (account) => account.slug === "uob-stash-account",
    );

    expect(stash?.conditions).toHaveLength(0);
    expect(stash?.conditionFit).toBe(1);
  });

  it("builds every account without NaN when paired with a reference", () => {
    for (const slug of bankRegistry.accountSlugs) {
      const result = buildComparison([slug, "uob-one-account"], profile);
      for (const account of result.accounts) {
        expect(Number.isFinite(account.eir)).toBe(true);
        expect(Number.isFinite(account.yearly)).toBe(true);
        expect(Number.isFinite(account.monthly)).toBe(true);
        expect(Number.isFinite(account.score.total)).toBe(true);
        expect(Number.isFinite(account.conditionFit)).toBe(true);
      }
    }
  });
});

describe("defaultComparePair", () => {
  it("returns two distinct accounts with the best EIRs", () => {
    const rates = currentRatesForProfile(profile);
    const [a, b] = defaultComparePair(rates);

    expect(a).not.toBe(b);
    expect(rates.eirs.has(a)).toBe(true);
    expect(rates.eirs.has(b)).toBe(true);
    expect((rates.eirs.get(a) ?? 0) >= (rates.eirs.get(b) ?? 0)).toBe(true);
  });

  it("falls back to different institutions when nothing earns interest", () => {
    const rates = currentRatesForProfile(NewProfile({}));
    const [a, b] = defaultComparePair(rates);
    const instA = bankRegistry.getInstitutionForAccount(a);
    const instB = bankRegistry.getInstitutionForAccount(b);

    expect(a).not.toBe(b);
    expect(instA?.id).not.toBe(instB?.id);
  });
});

describe("resolveComparePair", () => {
  const rates = currentRatesForProfile(profile);

  it("honours a valid URL pair", () => {
    const pair = resolveComparePair(
      new URLSearchParams("a=ocbc-360-account&b=uob-one-account"),
      rates,
    );
    expect(pair).toEqual(["ocbc-360-account", "uob-one-account"]);
  });

  it("rejects the same account twice", () => {
    const pair = resolveComparePair(
      new URLSearchParams("a=ocbc-360-account&b=ocbc-360-account"),
      rates,
    );
    expect(pair[0]).not.toBe(pair[1]);
  });

  it("rejects unknown slugs", () => {
    const pair = resolveComparePair(
      new URLSearchParams("a=not-a-bank&b=uob-one-account"),
      rates,
    );
    expect(rates.eirs.has(pair[0])).toBe(true);
    expect(rates.eirs.has(pair[1])).toBe(true);
    expect(pair).not.toContain("not-a-bank");
  });

  it("falls back when params are missing", () => {
    const pair = resolveComparePair(new URLSearchParams(""), rates);
    expect(pair[0]).not.toBe(pair[1]);
  });
});

describe("scoreLabel and date formatting", () => {
  it("maps score bands to labels", () => {
    expect(scoreLabel(100)).toBe("Excellent");
    expect(scoreLabel(80)).toBe("Excellent");
    expect(scoreLabel(79.9)).toBe("Strong");
    expect(scoreLabel(65)).toBe("Strong");
    expect(scoreLabel(64.9)).toBe("Fair");
    expect(scoreLabel(50)).toBe("Fair");
    expect(scoreLabel(49.9)).toBe("Limited");
  });

  it("formats ISO dates and passes placeholders through", () => {
    expect(formatCompareDate("2026-12-01")).toBe("1 Dec 2026");
    expect(formatCompareDate("Coming soon")).toBe("Coming soon");
    expect(formatCompareDate("Effective 2027-01-01")).toBe(
      "Effective 2027-01-01",
    );
  });
});
