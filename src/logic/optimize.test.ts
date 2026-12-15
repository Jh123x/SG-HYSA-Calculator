import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bankRegistry } from "@/banks";

const BANK_SLUGS = bankRegistry.accountSlugs;
import optimizeTablesJson from "@/data/optimizeTables.json";
import { FIELDS } from "@/consts/fields";
import { NewProfile } from "@/types/profile";
import {
  generateTablesInMemory,
  serializeTables,
} from "../../scripts/generate-optimize-tables";
import {
  PROBE_BASELINES,
  type OptimizeTablesFile,
} from "./optimizeProbe";
import {
  bestBank,
  buildCost,
  buildOptimizeGraph,
  clearOptimizeCaches,
  profileKey,
} from "./optimize";
import type {
  ActionPriorities,
  CandidateNode,
  OptimizeGraph,
} from "@/types/optimize";
import { DEFAULT_ACTION_PRIORITIES } from "./optimizePriorities";
import { searchToProfile } from "./profileUrl";
import { dbs_multiplier_interest } from "@/banks/dbs/account/multiplier/interest";

const tables = optimizeTablesJson as unknown as OptimizeTablesFile;
const NUMERIC_FIELDS = FIELDS.filter((f) => !f.isBoolean && f.key !== "Age");
const NON_SAVINGS_FIELDS = NUMERIC_FIELDS.filter((f) => f.key !== "Savings");

beforeEach(() => {
  // Pin the snapshot set used by the candidate assertions. The tables
  // themselves cover every snapshot, including future-dated ones.
  vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

const MID_PROFILE = NewProfile({
  Savings: 100_000,
  Age: 30,
  Salary: 3_000,
  Spending: 500,
  GiroTransactions: 3,
});

const MAXED_PROFILE = NewProfile({
  Savings: 300_000,
  Age: 30,
  Salary: 5_000,
  Spending: 1_000,
  Investment: 50_000,
  Insurance: 50_000,
  GiroTransactions: 3,
  MonthlyAccIncrease: 3_000,
  LoanInstallment: 1_000,
  OneTimeLoan: 500_000,
  PayNowReceived: 2_000,
  FXSpend: 600,
  IsNTUCMember: true,
  ReferredCustomer: true,
  IsShopeeVip: true,
});

function expectWithin(
  actual: number,
  expected: number,
  context: string,
): void {
  const tolerance = 1e-6 * Math.max(1, Math.abs(actual), Math.abs(expected));
  expect(
    Math.abs(actual - expected),
    `${context}: got ${actual}, expected ${expected}`,
  ).toBeLessThanOrEqual(tolerance);
}

function sourcesOf(graph: OptimizeGraph): string[] {
  return graph.candidates.flatMap((candidate) => candidate.sources);
}

function assertNoLosses(graph: OptimizeGraph): void {
  for (const candidate of graph.candidates) {
    expect(candidate.eir).toBeGreaterThan(graph.current.eir + 1e-9);
    expect(candidate.yearly).toBeGreaterThanOrEqual(
      graph.current.yearly - 1e-9,
    );
    expect(candidate.profile.Savings).toBeGreaterThanOrEqual(
      graph.current.profile.Savings,
    );
    expect(candidate.changedFields.length).toBeGreaterThan(0);
    expect(candidate.sources.length).toBeGreaterThan(0);
  }
}

function findCandidate(
  graph: OptimizeGraph,
  predicate: (candidate: CandidateNode) => boolean,
): CandidateNode | undefined {
  return graph.candidates.find(predicate);
}

describe("optimize tables", () => {
  it("covers every product snapshot", () => {
    for (const slug of BANK_SLUGS) {
      for (const snapshot of bankRegistry.requireAccount(slug).history) {
        const entry = tables.bySlug?.[slug]?.[snapshot.effectiveDate];
        expect(
          entry,
          `missing optimize table for ${slug} @ ${snapshot.effectiveDate}`,
        ).toBeDefined();
        expect(Array.isArray(entry.booleans)).toBe(true);
      }
    }
  });

  it("drifts from the checked-in JSON when rates change", () => {
    const regenerated = generateTablesInMemory();
    const checkedIn = `${JSON.stringify(optimizeTablesJson, null, 2)}\n`;
    expect(serializeTables(regenerated)).toBe(checkedIn);
  }, 30_000);

  it("only changes rate between the recorded breakpoints", () => {
    for (const slug of BANK_SLUGS) {
      for (const snapshot of bankRegistry.requireAccount(slug).history) {
        const table = tables.bySlug[slug][snapshot.effectiveDate];

        for (const meta of NON_SAVINGS_FIELDS) {
          const raw = table[meta.key];
          const breakpoints = Array.isArray(raw) ? (raw as number[]) : [];

          const samples = new Set<number>([
            0, 1, 2, 3, 10, 100, 150, 300, 500, 750, 1000, 3000, 15000,
            50_000, 100_000, 250_000, 1_000_000,
          ]);
          for (const breakpoint of breakpoints) {
            samples.add(Math.max(0, breakpoint - 1));
            samples.add(breakpoint);
            samples.add(breakpoint + 1);
          }

          for (const baseline of PROBE_BASELINES) {
            const yearlyAt = (value: number): number =>
              snapshot.interestFn({
                ...baseline,
                [meta.key]: value,
              }).toYearly();

            // A field that changes on every one-unit step is a continuous
            // multiplier rather than a step function. Citi 2025 uses one;
            // HSBC 2025's Everyday+ top-up bonus is another (1% of the
            // monthly increment, capped at S$360k). Ignore breakpoints above
            // the low-value samples so real step thresholds are still tested.
            const continuousRamp = [1, 2, 3, 4].every(
              (value) =>
                Math.abs(yearlyAt(value + 1) - yearlyAt(value)) > 1e-9,
            );
            const onlyHighBreakpoints = breakpoints.every(
              (breakpoint) => breakpoint > 4,
            );
            if (continuousRamp && onlyHighBreakpoints) continue;

            for (const sample of samples) {
              const atSample = yearlyAt(sample);

              let anchor = 0;
              for (const breakpoint of breakpoints) {
                if (breakpoint <= sample) anchor = breakpoint;
              }
              const atAnchor = yearlyAt(anchor);

              expectWithin(
                atSample,
                atAnchor,
                `${slug} @ ${snapshot.effectiveDate} ${String(meta.key)}=${sample} (baseline ${PROBE_BASELINES.indexOf(baseline)})`,
              );
            }
          }
        }
      }
    }
  });
});

describe("bestBank", () => {
  it("tie-breaks by earlier registry position when nothing earns interest", () => {
    clearOptimizeCaches();
    const best = bestBank(NewProfile({}));
    expect(best.slug).toBe(BANK_SLUGS[0]);
    expect(best.eir).toBe(0);
    expect(best.yearly).toBe(0);
  });
});

describe("purchase wording", () => {
  it("presents one-unit insurance/investment as buying the product", () => {
    const insurance = buildCost(
      [{ field: "Insurance", from: 0, to: 1 }],
      100,
    );
    expect(insurance.label).toBe("Buy insurance");
    expect(insurance.caveat).toContain("Insurance costs may vary");
    expect(
      buildCost([{ field: "Investment", from: 0, to: 1 }], 100).label,
    ).toBe("Buy investment");
    expect(
      buildCost([{ field: "LoanInstallment", from: 0, to: 1 }], 100).label,
    ).toBe("Take a loan");

    // Larger, real amounts keep the existing cost wording.
    expect(
      buildCost([{ field: "Insurance", from: 0, to: 12_000 }], 100).label,
    ).toContain("premiums");
    expect(
      buildCost([{ field: "Investment", from: 0, to: 20_000 }], 100).label,
    ).toBe("Invests $20,000/yr more");
    // DBS recognises investments monthly, so its rows quote the monthly amount.
    expect(
      buildCost([{ field: "Investment", from: 0, to: 20_000 }], 100, {
        monthlyInvestment: true,
      }).label,
    ).toBe("Invests $1,667/mo more");
  });
});

describe("candidate generation", () => {
  it("suggests the OCBC Grow top-up but not an arbitrary $300k raise", () => {
    clearOptimizeCaches();
    const profile = NewProfile({
      Savings: 240_000,
      Age: 30,
      Salary: 3_000,
      Spending: 500,
      MonthlyAccIncrease: 500,
      Insurance: 1,
      Investment: 1,
    });
    const graph = buildOptimizeGraph(profile);

    expect(graph.current.bankSlug).toBe("ocbc-360-account");
    const ocbc = findCandidate(
      graph,
      (candidate) => candidate.sources.includes("ocbc-360-account"),
    );
    expect(ocbc).toBeDefined();
    expect(ocbc!.changedFields).toEqual([
      { field: "Savings", from: 240_000, to: 250_000 },
    ]);
    expect(ocbc!.eir).toBeGreaterThan(graph.current.eir + 1e-9);

    const raisesTo300k = graph.candidates.filter((candidate) =>
      candidate.changedFields.some(
        (change) => change.field === "Savings" && change.to === 300_000,
      ),
    );
    expect(raisesTo300k).toHaveLength(0);
  });

  it("shows a spend increase as an increase, not a bank switch", () => {
    // Standard Chartered Bonus$aver is the best bank for this profile once
    // salary and insurance are in place. Spending 0 -> S$1,000 unlocks its
    // card-spend bonus and is labelled as a spend increase rather than a
    // switch to a different product.
    clearOptimizeCaches();
    const profile = NewProfile({
      Savings: 100_000,
      Age: 30,
      Salary: 5_000,
      Spending: 0,
      Insurance: 50_000,
      Investment: 50_000,
      GiroTransactions: 3,
    });
    const graph = buildOptimizeGraph(profile);

    const spend = findCandidate(graph, (candidate) =>
      candidate.changedFields.some(
        (change) =>
          change.field === "Spending" &&
          change.from === 0 &&
          change.to === 1_000,
      ),
    );
    expect(spend).toBeDefined();
    expect(spend!.cost.kind).toBe("spend");
    expect(spend!.cost.amount).toBe(1_000 * 12);
    expect(spend!.cost.label).toContain("Spends");
    expect(spend!.eir).toBeGreaterThan(graph.current.eir + 1e-9);
    // The best bank at P1 is the same bank as at P0 — an improvement, not a
    // switch to a different product.
    expect(spend!.bankSlug).toBe(graph.current.bankSlug);
    expect(spend!.bankSlug).toBe("standard-chartered-bonus-saver");
  });

  it("promotes a tiny Savings step to a block when the bank stays best", () => {
    clearOptimizeCaches();
    const graph = buildOptimizeGraph(NewProfile({}));
    const savingsAction = graph.candidates.find(
      (candidate) =>
        candidate.changedFields.length === 1 &&
        candidate.changedFields[0]!.field === "Savings",
    );

    expect(savingsAction).toBeDefined();
    const change = savingsAction!.changedFields[0]!;
    expect(Number(change.to) - Number(change.from)).toBe(1_000);
  });

  it("promotes the reported Savings +$1 case to a $1,000 block", () => {
    clearOptimizeCaches();
    const profile = searchToProfile(
      "Savings=86963&Salary=2000&Spending=500&MonthlyAccIncrease=500",
    );
    const graph = buildOptimizeGraph(profile);
    const savingsAction = graph.candidates.find(
      (candidate) =>
        candidate.changedFields.length === 1 &&
        candidate.changedFields[0]!.field === "Savings",
    );

    expect(savingsAction).toBeDefined();
    expect(savingsAction!.changedFields[0]!.to).toBe(87_963);
  });

  it("caps the Savings block at the next bracket end", () => {
    clearOptimizeCaches();
    const profile = searchToProfile(
      "Savings=99978&Salary=2000&Spending=500&MonthlyAccIncrease=500",
    );
    const graph = buildOptimizeGraph(profile);
    const savingsAction = graph.candidates.find(
      (candidate) =>
        candidate.changedFields.length === 1 &&
        candidate.changedFields[0]!.field === "Savings",
    );

    expect(savingsAction).toBeDefined();
    const change = savingsAction!.changedFields[0]!;
    expect(change.to).toBe(100_000);
    expect(Number(change.to) - Number(change.from)).toBe(22);
  });

  it("builds the DBS eligible transaction group at the next tier gap", () => {
    clearOptimizeCaches();
    const graph = buildOptimizeGraph(MID_PROFILE);
    const dbs = graph.candidates.find(
      (candidate) => candidate.bankSlug === "dbs-multiplier-account",
    );

    expect(dbs?.choice?.label).toBe("Eligible Transaction");
    expect(dbs?.choice?.amount).toBe(11_500);
    expect(dbs?.choice?.options.length).toBeGreaterThan(0);
    const dbsNow = dbs_multiplier_interest(MID_PROFILE).toYearlyPercent();
    for (const option of dbs!.choice!.options) {
      expect(option.changedFields).toHaveLength(1);
      expect(option.changedFields[0]!.field).toBe(option.field);
      // The option reports DBS's own rate at that profile, and it must be an
      // improvement on DBS's current rate.
      expect(option.eir).toBeCloseTo(
        dbs_multiplier_interest(option.profile).toYearlyPercent(),
        6,
      );
      expect(option.eir).toBeGreaterThan(dbsNow);
    }
  });

  it("keeps DBS categories selectable when another bank wins at that profile", () => {
    clearOptimizeCaches();
    // Priya's profile: topping up insurance or investment raises DBS Multiplier
    // to 2.20%, but it also feeds OCBC 360's bonuses (3.15% there). Both ways
    // to satisfy DBS must stay selectable, priced at DBS's own rate.
    const profile = searchToProfile(
      "Savings=100000&Age=30&Salary=5000&Spending=500",
    );
    const graph = buildOptimizeGraph(profile);
    const dbs = graph.candidates.find(
      (candidate) => candidate.bankSlug === "dbs-multiplier-account",
    );

    expect(dbs?.choice?.label).toBe("Eligible Transaction");
    expect(dbs?.choice?.amount).toBe(9_500);
    const options = dbs!.choice!.options;
    expect(options).toHaveLength(3);
    expect(options.map((option) => option.field)).toEqual(
      expect.arrayContaining(["LoanInstallment", "Insurance", "Investment"]),
    );

    for (const option of options) {
      expect(option.eir).toBeCloseTo(2.2, 6);
      expect(option.yearly).toBeCloseTo(2_200, 6);
    }

    const insurance = options.find((option) => option.field === "Insurance")!;
    expect(bestBank(insurance.profile).slug).not.toBe("dbs-multiplier-account");

    // DBS counts 1/12 of a yearly investment/premium per month, so the yearly
    // amount needed is twelve times the monthly gap.
    expect(insurance.changedFields).toEqual([
      { field: "Insurance", from: 0, to: 114_000 },
    ]);
    expect(insurance.cost.label).toBe(
      "Pays $114,000/yr more in premiums",
    );
    const investment = options.find((option) => option.field === "Investment")!;
    expect(investment.changedFields).toEqual([
      { field: "Investment", from: 0, to: 114_000 },
    ]);
    expect(investment.cost.label).toBe("Invests $9,500/mo more");
  });

  it("offers the DBS category breakpoint once the eligible total is maxed", () => {
    clearOptimizeCaches();
    // Reported URL: salary alone already clears the S$30k eligible-transaction
    // tier, so the only remaining rate step is opening one more category.
    const profile = searchToProfile(
      "Savings=100000&Age=30&Salary=30000&Spending=150&LoanInstallment=5000",
    );
    const graph = buildOptimizeGraph(profile);
    const dbs = graph.candidates.filter(
      (candidate) => candidate.bankSlug === "dbs-multiplier-account",
    );

    expect(dbs).toHaveLength(1);
    const category = dbs[0]!;
    expect(category.choice?.label).toBe("Eligible Category");
    expect(category.choice?.amount).toBe(1);
    expect(category.eir).toBeCloseTo(4.1, 6);
    expect(category.deltaYearly).toBeCloseTo(1_100, 6);
    expect(category.changedFields).toEqual([
      { field: "Insurance", from: 0, to: 1 },
    ]);
    expect(category.choice?.options.map((option) => option.field)).toEqual([
      "Insurance",
      "Investment",
    ]);
    // A token investment would not qualify: DBS needs at least S$100/month.
    const investment = category.choice!.options.find(
      (option) => option.field === "Investment",
    )!;
    expect(investment.changedFields).toEqual([
      { field: "Investment", from: 0, to: 1_200 },
    ]);
    expect(investment.cost.label).toBe("Invests $100/mo more");
    for (const option of category.choice!.options) {
      expect(bestBank(option.profile).slug).toBe("dbs-multiplier-account");
    }
  });

  it("only shows rows where the source account is the best bank", () => {
    for (const profile of [MID_PROFILE, MAXED_PROFILE]) {
      clearOptimizeCaches();
      for (const candidate of buildOptimizeGraph(profile).candidates) {
        expect(candidate.sources).toContain(candidate.bankSlug);
      }
    }
  });

  it("folds a rate-preserving decrease into a candidate cost offset", () => {
    clearOptimizeCaches();
    const profile = NewProfile({
      Savings: 100_000,
      Age: 30,
      Salary: 5_000,
      Spending: 0,
      Insurance: 50_000,
      Investment: 50_000,
      GiroTransactions: 3,
    });

    const graph = buildOptimizeGraph(profile);
    const candidate = graph.candidates.find(
      (entry) => entry.bankSlug === "standard-chartered-bonus-saver",
    );

    expect(candidate).toBeTruthy();
    expect(candidate!.changedFields).toEqual(
      expect.arrayContaining([
        { field: "Spending", from: 0, to: 1_000 },
        { field: "Insurance", from: 50_000, to: 24_000 },
      ]),
    );
    expect(candidate!.profile.Insurance).toBe(24_000);
    expect(candidate!.profile.Spending).toBe(1_000);
    expect(candidate!.cost.label).toContain(
      "Pays $26,000/yr less in premiums",
    );
    expect(candidate!.cost.annualCost).toBeLessThan(0);
    expect(candidate!.cost.net).toBeGreaterThan(0);
    expect(candidate!.bankSlug).toBe(candidate!.sources[0]);
  });

  it("never loses money and never suggests withdrawing savings", () => {
    const profiles = [
      NewProfile({}),
      MID_PROFILE,
      NewProfile({
        Savings: 240_000,
        Age: 30,
        Salary: 3_000,
        Spending: 500,
        MonthlyAccIncrease: 500,
        Insurance: 1,
        Investment: 1,
      }),
      NewProfile({
        Savings: 1_200_000,
        Age: 30,
        Salary: 1_500,
        Spending: 0,
      }),
      MAXED_PROFILE,
    ];

    for (const profile of profiles) {
      clearOptimizeCaches();
      assertNoLosses(buildOptimizeGraph(profile));
    }
  });

  it("produces at most one candidate per registered product", () => {
    for (const profile of [MID_PROFILE, MAXED_PROFILE]) {
      clearOptimizeCaches();
      const graph = buildOptimizeGraph(profile);
      const sources = sourcesOf(graph);
      expect(new Set(sources).size).toBe(sources.length);
      expect(graph.candidates.length).toBeLessThanOrEqual(BANK_SLUGS.length);
      expect(new Set(graph.candidates.map((c) => c.id)).size).toBe(
        graph.candidates.length,
      );
    }
  });

  it("renders boolean toggles as eligibility-dependent arrows", () => {
    clearOptimizeCaches();
    const profile = NewProfile({
      Savings: 800_000,
      Age: 30,
      Salary: 1_500,
      Spending: 200,
      IsNTUCMember: false,
    });
    const graph = buildOptimizeGraph(profile);

    const toggle = findCandidate(graph, (candidate) =>
      candidate.changedFields.some(
        (change) => change.field === "ReferredCustomer" && change.to === true,
      ),
    );
    expect(toggle).toBeDefined();
    expect(toggle!.sources).toContain("trust-bank-flex");
    expect(toggle!.bankSlug).toBe("trust-bank-flex");
    expect(toggle!.cost.kind).toBe("eligibility");
    expect(toggle!.cost.amount).toBeNull();
    expect(toggle!.cost.label).toContain("Eligibility-dependent");
    expect(toggle!.eir).toBeGreaterThan(graph.current.eir + 1e-9);
    expect(toggle!.yearly).toBeGreaterThanOrEqual(graph.current.yearly);
  });

  it("uses each account's priority list to choose its action", () => {
    clearOptimizeCaches();
    const defaultGraph = buildOptimizeGraph(MID_PROFILE);
    const defaultOcbc = findCandidate(defaultGraph, (candidate) =>
      candidate.sources.includes("ocbc-360-account"),
    );
    expect(defaultOcbc).toBeDefined();
    // The default OCBC list tries MonthlyAccIncrease before Insurance.
    expect(
      defaultOcbc!.changedFields.some(
        (change) => change.field === "MonthlyAccIncrease",
      ),
    ).toBe(true);

    clearOptimizeCaches();
    const base = DEFAULT_ACTION_PRIORITIES["ocbc-360-account"] ?? [];
    const custom: ActionPriorities = {
      ...DEFAULT_ACTION_PRIORITIES,
      "ocbc-360-account": [
        "Insurance",
        ...base.filter((field) => field !== "Insurance"),
      ],
    };
    const customGraph = buildOptimizeGraph(MID_PROFILE, null, custom);
    const customOcbc = findCandidate(customGraph, (candidate) =>
      candidate.sources.includes("ocbc-360-account"),
    );
    expect(customOcbc).toBeDefined();
    expect(
      customOcbc!.changedFields.some(
        (change) => change.field === "Insurance",
      ),
    ).toBe(true);
  });

  it("keeps net-negative actions visible", () => {
    clearOptimizeCaches();
    const graph = buildOptimizeGraph(MID_PROFILE);
    const negative = graph.candidates.filter(
      (candidate) => candidate.cost.net < 0,
    );
    expect(negative.length).toBeGreaterThan(0);
    for (const candidate of negative) {
      expect(candidate.cost.annualCost).toBeGreaterThan(0);
      expect(candidate.yearly).toBeGreaterThanOrEqual(graph.current.yearly);
    }
  });
});

describe("drill-down", () => {
  it("reproduces the focused profile and preserves every invariant", () => {
    clearOptimizeCaches();
    const graph = buildOptimizeGraph(MID_PROFILE);
    expect(graph.candidates.length).toBeGreaterThan(0);

    for (const candidate of graph.candidates.slice(0, 3)) {
      const focused = buildOptimizeGraph(
        candidate.profile,
        graph.current.profile,
      );

      expect(profileKey(focused.current.profile)).toBe(
        profileKey(candidate.profile),
      );
      expect(focused.current.eir).toBeCloseTo(candidate.eir, 9);
      expect(focused.previous).not.toBeNull();
      expect(focused.previous!.bankSlug).toBe(graph.current.bankSlug);
      assertNoLosses(focused);
    }
  });
});

describe("determinism and dedupe", () => {
  it("returns identical results on a cold recomputation", () => {
    clearOptimizeCaches();
    const first = buildOptimizeGraph(MID_PROFILE);
    clearOptimizeCaches();
    const second = buildOptimizeGraph(MID_PROFILE);

    expect(second.current).toEqual(first.current);
    expect(second.candidates).toEqual(first.candidates);
  });

  it("dedupes converging actions by canonical profile key", () => {
    clearOptimizeCaches();
    const graph = buildOptimizeGraph(NewProfile({}));
    const ids = graph.candidates.map((candidate) => candidate.id);
    expect(new Set(ids).size).toBe(ids.length);

    const merged = graph.candidates.find(
      (candidate) => candidate.sources.length > 1,
    );
    expect(merged).toBeDefined();
    expect(new Set(merged!.sources).size).toBe(merged!.sources.length);
  });
});

describe("empty state", () => {
  it("returns no candidates for a maxed-out profile", () => {
    clearOptimizeCaches();
    const graph = buildOptimizeGraph(MAXED_PROFILE);
    expect(graph.candidates).toHaveLength(0);
    expect(graph.current.bankSlug).toBeTruthy();
  });
});

describe("performance", () => {
  it("builds a cold graph quickly and serves a cached graph instantly", () => {
    clearOptimizeCaches();

    const coldStart = performance.now();
    const coldGraph = buildOptimizeGraph(MID_PROFILE);
    const cold = performance.now() - coldStart;

    const warmStart = performance.now();
    const warmGraph = buildOptimizeGraph(MID_PROFILE);
    const warm = performance.now() - warmStart;

    // eslint-disable-next-line no-console
    console.log(
      `optimize cold=${cold.toFixed(2)}ms warm=${warm.toFixed(2)}ms candidates=${coldGraph.candidates.length}`,
    );

    expect(coldGraph.candidates.length).toBeGreaterThan(0);
    expect(warmGraph.candidates).toBe(coldGraph.candidates);
    expect(cold).toBeLessThan(250);
    expect(warm).toBeLessThan(5);
  });
});
