import { ResultInterest } from "../../../../types/interest_result";
import { NewProfile } from "../../../../types/profile";
import { Ocbc360History } from "./history";
import {
  ocbc_interest_07_2025,
  ocbc_interest_05_2026,
  ocbc_interest_08_2026,
  ocbc_interest_12_2026,
} from "./interest";
import { deriveRateNodes } from "../../../../logic/history";

interface testCase {
  caseName: string;

  savings: number;
  salary: number;
  balanceIncrease: number;
  spending: number;
  insurance: boolean;
  investment: boolean;

  expectedResult: number;
}

describe("OCBC Interest rates", () => {
  const testCases: Array<testCase> = [
    {
      caseName: "250k and all criteria",
      savings: 250_000,
      salary: 1800,
      balanceIncrease: 500,
      spending: 500,
      insurance: true,
      investment: true,

      expectedResult: 8575,
    },
    {
      caseName: "100k and all criteria",

      savings: 100_000,
      salary: 1800,
      balanceIncrease: 500,
      spending: 500,
      insurance: true,
      investment: true,

      expectedResult: 6300,
    },
    {
      caseName: "100k + salary + save",

      savings: 100_000,
      salary: 1800,
      balanceIncrease: 500,
      spending: 500,
      insurance: false,
      investment: false,

      expectedResult: 3300,
    },
    {
      caseName: "0 should return 0",
      savings: 0,
      salary: 1800,
      balanceIncrease: 500,
      spending: 500,
      insurance: true,
      investment: true,

      expectedResult: 0,
    },
  ];
  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = ocbc_interest_07_2025(
        NewProfile({
          Savings: tc.savings,
          Salary: tc.salary,
          Spending: tc.spending,
          Investment: tc.investment ? 100 : 0,
          Insurance: tc.insurance ? 100 : 0,
          MonthlyAccIncrease: tc.balanceIncrease,
        }),
      );

      expect(result).toEqual(new ResultInterest(tc.expectedResult, tc.savings));
    });
  }
});

describe("OCBC 360 — May 2026 rates (golden tests)", () => {
  /**
   * Manually verified expected values for ocbc_interest_05_2026.
   *
   * Rate structure (effective 2026-05-01):
   *   Base: 0.05% on all tiers
   *   Salary (≥$1,800):  +1.00% first $75K / +2.00% next $25K
   *   Save (ADB +$500):   +0.40% first $75K / +0.40% next $25K
   *   Spend (≥$500):      +0.25% first $75K / +0.25% next $25K
   *   Insure (>$0):       +1.00% first $75K / +2.00% next $25K
   *   Invest (>$0):       +1.00% first $75K / +2.00% next $25K
   *   Balance ≥$250K:     +1.20% first $75K / +1.20% next $25K
   *   Above $100K:        0.05% base rate (no bonus)
   */
  const cases: Array<testCase & { eir: number }> = [
    {
      caseName: "$100K with all 5 criteria (no $250K bonus)",
      savings: 100_000,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: true,
      investment: true,
      // T1: 0.05+1.0+0.4+0.25+1.0+1.0 = 3.70% → $75K * 0.037 = $2,775
      // T2: 0.05+2.0+0.4+0.25+2.0+2.0 = 6.70% → $25K * 0.067 = $1,675
      // Total = $4,450
      expectedResult: 4450,
      eir: 4.45,
    },
    {
      caseName: "$250K with all 6 criteria",
      savings: 250_000,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: true,
      investment: true,
      // T1: 3.70 + 1.20 = 4.90% → $75K * 0.049 = $3,675
      // T2: 6.70 + 1.20 = 7.90% → $25K * 0.079 = $1,975
      // Remaining $150K at 0.05% base = $75
      // Total = $5,725
      expectedResult: 5725,
      eir: 2.29,
    },
    {
      caseName: "$100K salary + save + spend only (no Insure/Invest)",
      savings: 100_000,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: false,
      investment: false,
      // T1: 0.05+1.0+0.4+0.25 = 1.70% → $75K * 0.017 = $1,275
      // T2: 0.05+2.0+0.4+0.25 = 2.70% → $25K * 0.027 = $675
      // Total = $1,950
      expectedResult: 1950,
      eir: 1.95,
    },
    {
      caseName: "$50K salary only",
      savings: 50_000,
      salary: 5_000,
      balanceIncrease: 0,
      spending: 0,
      insurance: false,
      investment: false,
      // T1: 0.05+1.0 = 1.05% → $50K * 0.0105 = $525
      expectedResult: 525,
      eir: 1.05,
    },
    {
      caseName: "$10K no criteria met",
      savings: 10_000,
      salary: 0,
      balanceIncrease: 0,
      spending: 0,
      insurance: false,
      investment: false,
      // T1: 0.05% → $10K * 0.0005 = $5
      expectedResult: 5,
      eir: 0.05,
    },
  ];

  for (const tc of cases) {
    it(tc.caseName, () => {
      const result = ocbc_interest_05_2026(
        NewProfile({
          Savings: tc.savings,
          Salary: tc.salary,
          Spending: tc.spending,
          Investment: tc.investment ? 100 : 0,
          Insurance: tc.insurance ? 100 : 0,
          MonthlyAccIncrease: tc.balanceIncrease,
        }),
      );

      expect(result.toYearly()).toBe(tc.expectedResult);
      expect(result.toYearlyPercent()).toBeCloseTo(tc.eir, 1);
    });
  }
});

describe("OCBC 360 — limited-time Save bonus (Aug–Dec 2026)", () => {
  /**
   * From 1 Aug to 31 Dec 2026 the Save category pays +0.50% on the first
   * S$75K and +1.10% on the next S$25K (0.65% EIR) instead of +0.40% flat.
   * Everything else is unchanged from the May 2026 rates.
   */
  const cases: Array<testCase & { eir: number }> = [
    {
      caseName: "$100K with all 5 criteria (no $250K bonus)",
      savings: 100_000,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: true,
      investment: true,
      // T1: 0.05+1.0+0.5+0.25+1.0+1.0 = 3.80% → $75K * 0.038 = $2,850
      // T2: 0.05+2.0+1.1+0.25+2.0+2.0 = 7.40% → $25K * 0.074 = $1,850
      // Total = $4,700
      expectedResult: 4700,
      eir: 4.7,
    },
    {
      caseName: "$250K with all 6 criteria",
      savings: 250_000,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: true,
      investment: true,
      // T1: 3.80 + 1.20 = 5.00% → $75K * 0.05 = $3,750
      // T2: 7.40 + 1.20 = 8.60% → $25K * 0.086 = $2,150
      // Remaining $150K at 0.05% base = $75
      // Total = $5,975
      expectedResult: 5975,
      eir: 2.39,
    },
    {
      caseName: "$100K salary + save + spend only (no Insure/Invest)",
      savings: 100_000,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: false,
      investment: false,
      // T1: 0.05+1.0+0.5+0.25 = 1.80% → $75K * 0.018 = $1,350
      // T2: 0.05+2.0+1.1+0.25 = 3.40% → $25K * 0.034 = $850
      // Total = $2,200
      expectedResult: 2200,
      eir: 2.2,
    },
    {
      caseName: "$50K salary only",
      savings: 50_000,
      salary: 5_000,
      balanceIncrease: 0,
      spending: 0,
      insurance: false,
      investment: false,
      // T1: 0.05+1.0 = 1.05% → $50K * 0.0105 = $525
      expectedResult: 525,
      eir: 1.05,
    },
    {
      caseName: "$10K no criteria met",
      savings: 10_000,
      salary: 0,
      balanceIncrease: 0,
      spending: 0,
      insurance: false,
      investment: false,
      // T1: 0.05% → $10K * 0.0005 = $5
      expectedResult: 5,
      eir: 0.05,
    },
  ];

  for (const tc of cases) {
    it(tc.caseName, () => {
      const result = ocbc_interest_08_2026(
        NewProfile({
          Savings: tc.savings,
          Salary: tc.salary,
          Spending: tc.spending,
          Investment: tc.investment ? 100 : 0,
          Insurance: tc.insurance ? 100 : 0,
          MonthlyAccIncrease: tc.balanceIncrease,
        }),
      );

      expect(result.toYearly()).toBe(tc.expectedResult);
      expect(result.toYearlyPercent()).toBeCloseTo(tc.eir, 1);
    });
  }
});

describe("OCBC 360 — December 2026 rates", () => {
  /**
   * From 1 December 2026 OCBC raised the Salary, Save, Spend and Grow
   * bonuses (Insure/Invest unchanged), taking the maximum EIR on the
   * first S$100,000 from 4.45% to 5.25%.
   *
   * Rate structure (effective 2026-12-01):
   *   Base: 0.05% on all tiers
   *   Salary (≥$1,800):  +1.20% first $75K / +2.40% next $25K
   *   Save (ADB +$500):   +0.60% first $75K / +1.60% next $25K
   *   Spend (≥$500):      +0.35% first $75K / +0.35% next $25K
   *   Insure (>$0):       +1.00% first $75K / +2.00% next $25K
   *   Invest (>$0):       +1.00% first $75K / +2.00% next $25K
   *   Balance ≥$250K:     +2.00% first $75K / +2.00% next $25K
   *   Above $100K:        0.05% base rate (no bonus)
   */
  const cases: Array<testCase & { eir: number }> = [
    {
      caseName: "$100K with all 5 criteria (no $250K bonus)",
      savings: 100_000,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: true,
      investment: true,
      // T1: 0.05+1.20+0.60+0.35+1.00+1.00 = 4.20% → $75K * 0.042 = $3,150
      // T2: 0.05+2.40+1.60+0.35+2.00+2.00 = 8.40% → $25K * 0.084 = $2,100
      // Total = $5,250
      expectedResult: 5250,
      eir: 5.25,
    },
    {
      caseName: "$250K with all 6 criteria",
      savings: 250_000,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: true,
      investment: true,
      // T1: 4.20 + 2.00 = 6.20% → $75K * 0.062 = $4,650
      // T2: 8.40 + 2.00 = 10.40% → $25K * 0.104 = $2,600
      // Remaining $150K at 0.05% base = $75
      // Total = $7,325
      expectedResult: 7325,
      eir: 2.93,
    },
    {
      caseName: "$100K salary + save + spend only (no Insure/Invest)",
      savings: 100_000,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: false,
      investment: false,
      // T1: 0.05+1.20+0.60+0.35 = 2.20% → $75K * 0.022 = $1,650
      // T2: 0.05+2.40+1.60+0.35 = 4.40% → $25K * 0.044 = $1,100
      // Total = $2,750
      expectedResult: 2750,
      eir: 2.75,
    },
    {
      caseName: "$75K tier boundary with all 5 criteria",
      savings: 75_000,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: true,
      investment: true,
      // T1: 4.20% → $75K * 0.042 = $3,150
      expectedResult: 3150,
      eir: 4.2,
    },
    {
      caseName: "$50K salary only",
      savings: 50_000,
      salary: 5_000,
      balanceIncrease: 0,
      spending: 0,
      insurance: false,
      investment: false,
      // T1: 0.05+1.20 = 1.25% → $50K * 0.0125 = $625
      expectedResult: 625,
      eir: 1.25,
    },
    {
      caseName: "$10K no criteria met",
      savings: 10_000,
      salary: 0,
      balanceIncrease: 0,
      spending: 0,
      insurance: false,
      investment: false,
      // T1: 0.05% → $10K * 0.0005 = $5
      expectedResult: 5,
      eir: 0.05,
    },
    {
      caseName: "0 should return 0",
      savings: 0,
      salary: 5_000,
      balanceIncrease: 1_000,
      spending: 1_000,
      insurance: true,
      investment: true,
      expectedResult: 0,
      eir: 0,
    },
  ];

  for (const tc of cases) {
    it(tc.caseName, () => {
      const result = ocbc_interest_12_2026(
        NewProfile({
          Savings: tc.savings,
          Salary: tc.salary,
          Spending: tc.spending,
          Investment: tc.investment ? 100 : 0,
          Insurance: tc.insurance ? 100 : 0,
          MonthlyAccIncrease: tc.balanceIncrease,
        }),
      );

      expect(result.toYearly()).toBe(tc.expectedResult);
      expect(result.toYearlyPercent()).toBeCloseTo(tc.eir, 2);
    });
  }
});

describe("OCBC 360 — future-node transition", () => {
  const fullProfile = NewProfile({
    Savings: 100_000,
    Salary: 5_000,
    MonthlyAccIncrease: 1_000,
    Spending: 1_000,
    Insurance: 100,
    Investment: 100,
  });

  it("shows current + future nodes before 1 Dec 2026", () => {
    const nodes = deriveRateNodes(
      "ocbc-360-account",
      "OCBC 360",
      new Ocbc360History().snapshots,
      "2026-11-30",
    );

    expect(nodes.map((node) => node.label)).toEqual([
      "OCBC 360 (Current)",
      "OCBC 360 (2026/12)",
    ]);
    expect(nodes.map((node) => node.isFuture)).toEqual([false, true]);
    expect(nodes[0].interestFn(fullProfile).toYearlyPercent()).toBeCloseTo(
      4.7,
      2,
    );
    expect(nodes[1].interestFn(fullProfile).toYearlyPercent()).toBeCloseTo(
      5.25,
      2,
    );
  });

  it("collapses to one current node on 1 Dec 2026", () => {
    const nodes = deriveRateNodes(
      "ocbc-360-account",
      "OCBC 360",
      new Ocbc360History().snapshots,
      "2026-12-01",
    );

    expect(nodes).toHaveLength(1);
    expect(nodes[0].label).toBe("OCBC 360");
    expect(nodes[0].isFuture).toBe(false);
    expect(nodes[0].interestFn(fullProfile).toYearlyPercent()).toBeCloseTo(
      5.25,
      2,
    );
  });
});
