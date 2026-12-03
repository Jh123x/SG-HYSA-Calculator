import { ResultInterest } from "../../../../types/interest_result";
import { NewProfile, type Profile } from "../../../../types/profile";
import {
  cimb_fastsaver_interest_11_2022,
  cimb_fastsaver_interest_10_2024,
  cimb_fastsaver_interest_04_2025,
  cimb_fastsaver_interest_08_2025,
  cimb_fastsaver_interest_09_2025,
  cimb_fastsaver_interest_10_2025,
  cimb_fastsaver_interest_01_2026,
} from "./interest";

interface TestCase {
  caseName: string;
  savings: number;
  age?: number;
  salary?: number;
  spending?: number;
  expectedResult: number;
}

const runCases = (
  interestFn: (profile: Profile) => ResultInterest,
  cases: Array<TestCase>,
) => {
  for (const testCase of cases) {
    it(testCase.caseName, () => {
      const profile = NewProfile({
        Savings: testCase.savings,
        Age: testCase.age ?? 16,
        Salary: testCase.salary ?? 0,
        Spending: testCase.spending ?? 0,
      });
      expect(interestFn(profile)).toEqual(
        new ResultInterest(testCase.expectedResult, testCase.savings),
      );
    });
  }
};

describe("CIMB FastSaver (Nov 2022) — prevailing tiers", () => {
  runCases(cimb_fastsaver_interest_11_2022, [
    { caseName: "No savings earns nothing", savings: 0, expectedResult: 0 },
    {
      caseName: "First tier earns 1.50%",
      savings: 25_000,
      // 25,000 * 1.50%
      expectedResult: 375,
    },
    {
      caseName: "At S$50,000: 1.50% + 2.50%",
      savings: 50_000,
      // 375 + 625
      expectedResult: 1_000,
    },
    {
      caseName: "At S$75,000: 1.50% + 2.50% + 3.50%",
      savings: 75_000,
      // 375 + 625 + 875
      expectedResult: 1_875,
    },
    {
      caseName: "Above S$75,000 earns 0.80% on the excess",
      savings: 100_000,
      // 1,875 + 200
      expectedResult: 2_075,
    },
    {
      caseName: "No cap: S$1,000,000",
      savings: 1_000_000,
      // 1,875 + 925,000 * 0.80%
      expectedResult: 9_275,
    },
  ]);
});

describe("CIMB FastSaver (Oct 2024) — prevailing tiers", () => {
  runCases(cimb_fastsaver_interest_10_2024, [
    {
      caseName: "First tier earns 1.19%",
      savings: 25_000,
      // 25,000 * 1.19%
      expectedResult: 297.5,
    },
    {
      caseName: "At S$50,000: 1.19% + 2.19%",
      savings: 50_000,
      // 297.5 + 547.5
      expectedResult: 845,
    },
    {
      caseName: "At S$100,000: 1.19% + 2.19% + 3.30% + 0.80%",
      savings: 100_000,
      // 297.5 + 547.5 + 825 + 200
      expectedResult: 1_870,
    },
  ]);
});

describe("CIMB FastSaver (Apr 2025) — prevailing tiers", () => {
  runCases(cimb_fastsaver_interest_04_2025, [
    {
      caseName: "First tier is unchanged at 1.19%",
      savings: 25_000,
      expectedResult: 297.5,
    },
    {
      caseName: "Third tier cut: S$50,000 earns 1.19% + 2.09%",
      savings: 50_000,
      // 297.5 + 522.5
      expectedResult: 820,
    },
    {
      caseName: "At S$100,000: 1.19% + 2.09% + 2.70% + 0.80%",
      savings: 100_000,
      // 297.5 + 522.5 + 675 + 200
      expectedResult: 1_695,
    },
  ]);
});

describe("CIMB FastSaver (Aug 2025) — prevailing tiers", () => {
  runCases(cimb_fastsaver_interest_08_2025, [
    {
      caseName: "First tier earns 0.88%",
      savings: 25_000,
      // 25,000 * 0.88%
      expectedResult: 220,
    },
    {
      caseName: "At S$50,000: 0.88% + 1.78%",
      savings: 50_000,
      // 220 + 445
      expectedResult: 665,
    },
    {
      caseName: "At S$100,000: 0.88% + 1.78% + 2.50% + 0.80%",
      savings: 100_000,
      // 220 + 445 + 625 + 200
      expectedResult: 1_490,
    },
  ]);
});

describe("CIMB FastSaver (Sep 2025) — prevailing tiers", () => {
  runCases(cimb_fastsaver_interest_09_2025, [
    {
      caseName: "First tier earns 0.68%",
      savings: 25_000,
      // 25,000 * 0.68%
      expectedResult: 170,
    },
    {
      caseName: "At S$50,000: 0.68% + 1.48%",
      savings: 50_000,
      // 170 + 370
      expectedResult: 540,
    },
    {
      caseName: "At S$100,000: 0.68% + 1.48% + 2.18% + 0.80%",
      savings: 100_000,
      // 170 + 370 + 545 + 200
      expectedResult: 1_285,
    },
  ]);
});

describe("CIMB FastSaver (Oct 2025) — legacy card bonus", () => {
  runCases(cimb_fastsaver_interest_10_2025, [
    { caseName: "No savings earns nothing", savings: 0, expectedResult: 0 },
    {
      caseName: "First tier earns 0.50%",
      savings: 10_000,
      expectedResult: 50,
    },
    {
      caseName: "At the first tier boundary, 0.50% on S$25,000",
      savings: 25_000,
      expectedResult: 125,
    },
    {
      caseName: "S$1 above the first tier earns 1.08% on that S$1",
      savings: 25_001,
      expectedResult: 125.0108,
    },
    {
      caseName: "At S$50,000: 0.50% + 1.08%",
      savings: 50_000,
      expectedResult: 395,
    },
    {
      caseName: "At the S$75,000 boundary: 0.50% + 1.08% + 1.58%",
      savings: 75_000,
      expectedResult: 790,
    },
    {
      caseName: "Above S$75,000 earns 0.50% on the excess",
      savings: 100_000,
      // 125 + 270 + 395 + 125
      expectedResult: 915,
    },
    {
      caseName: "No cap: S$1,000,000",
      savings: 1_000_000,
      // (125 + 270 + 395) + 925,000 * 0.50%
      expectedResult: 5_415,
    },
    {
      caseName: "Salary below S$1,000 earns no salary bonus",
      savings: 25_000,
      salary: 999,
      expectedResult: 125,
    },
    {
      caseName: "Salary of S$1,000 adds 0.50%",
      savings: 25_000,
      salary: 1_000,
      expectedResult: 250,
    },
    {
      caseName: "Card spend below S$300 earns no card bonus",
      savings: 25_000,
      spending: 299,
      expectedResult: 125,
    },
    {
      caseName: "Card spend of S$300 adds 1.00%",
      savings: 25_000,
      spending: 300,
      // 125 + 250
      expectedResult: 375,
    },
    {
      caseName: "Card spend of S$799 still earns 1.00%",
      savings: 25_000,
      spending: 799,
      expectedResult: 375,
    },
    {
      caseName: "Card spend of S$800 adds 1.50%",
      savings: 25_000,
      spending: 800,
      // 125 + 375
      expectedResult: 500,
    },
    {
      caseName: "Salary and card bonuses stack (S$25,000)",
      savings: 25_000,
      salary: 1_000,
      spending: 800,
      // 125 + (125 + 375)
      expectedResult: 625,
    },
    {
      caseName: "Bonuses are capped at the first S$25,000 (S$50,000)",
      savings: 50_000,
      salary: 1_000,
      spending: 800,
      // 395 + 500
      expectedResult: 895,
    },
    {
      caseName: "Bonuses are capped at the first S$25,000 (S$100,000)",
      savings: 100_000,
      salary: 1_000,
      spending: 800,
      // 915 + 500
      expectedResult: 1_415,
    },
    {
      caseName: "Bonuses on a balance inside the first tier",
      savings: 10_000,
      salary: 1_000,
      spending: 800,
      // 50 + (50 + 150)
      expectedResult: 250,
    },
  ]);
});

describe("CIMB FastSaver (Jan 2026) — current card bonus", () => {
  runCases(cimb_fastsaver_interest_01_2026, [
    {
      caseName: "First tier earns 0.50%",
      savings: 25_000,
      expectedResult: 125,
    },
    {
      caseName: "Salary of S$1,000 adds 0.50%",
      savings: 25_000,
      salary: 1_000,
      expectedResult: 250,
    },
    {
      caseName: "Card spend of S$300 earns no card bonus",
      savings: 25_000,
      spending: 300,
      expectedResult: 125,
    },
    {
      caseName: "Card spend of S$799 earns no card bonus",
      savings: 25_000,
      spending: 799,
      expectedResult: 125,
    },
    {
      caseName: "Card spend of S$800 adds 1.00%",
      savings: 25_000,
      spending: 800,
      // 125 + 250
      expectedResult: 375,
    },
    {
      caseName: "Salary and card bonuses stack (S$25,000)",
      savings: 25_000,
      salary: 1_000,
      spending: 800,
      // 125 + (125 + 250)
      expectedResult: 500,
    },
    {
      caseName: "Bonuses are capped at the first S$25,000 (S$50,000)",
      savings: 50_000,
      salary: 1_000,
      spending: 800,
      // 395 + 375
      expectedResult: 770,
    },
    {
      caseName: "Bonuses are capped at the first S$25,000 (S$100,000)",
      savings: 100_000,
      salary: 1_000,
      spending: 800,
      // 915 + 375
      expectedResult: 1_290,
    },
    {
      caseName: "Bonuses are capped at the first S$25,000 (S$1,000,000)",
      savings: 1_000_000,
      salary: 1_000,
      spending: 800,
      // 5,415 + 375
      expectedResult: 5_790,
    },
  ]);
});

describe("CIMB FastSaver — age restriction", () => {
  it("earns nothing below age 16", () => {
    const result = cimb_fastsaver_interest_01_2026(
      NewProfile({
        Savings: 25_000,
        Age: 15,
        Salary: 1_000,
        Spending: 800,
      }),
    );
    expect(result).toEqual(new ResultInterest(0, 25_000));
  });

  it("earns from age 16 onwards", () => {
    const result = cimb_fastsaver_interest_01_2026(
      NewProfile({
        Savings: 25_000,
        Age: 16,
        Salary: 1_000,
        Spending: 800,
      }),
    );
    expect(result).toEqual(new ResultInterest(500, 25_000));
  });

  it("applies the restriction to historical snapshots too", () => {
    const result = cimb_fastsaver_interest_11_2022(
      NewProfile({ Savings: 25_000, Age: 15 }),
    );
    expect(result).toEqual(new ResultInterest(0, 25_000));
  });
});
