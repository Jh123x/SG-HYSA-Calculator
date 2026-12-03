import { ResultInterest } from "../types/interest_result";
import { NewProfile, type Profile } from "../types/profile";
import { cimb_fastsaver_interest_10_2025 } from "./cimb_fastsaver";

interface TestCase {
  caseName: string;
  profile: Profile;
  expectedResult: number;
}

const runCases = (cases: Array<TestCase>) => {
  for (const testCase of cases) {
    it(testCase.caseName, () => {
      const result = cimb_fastsaver_interest_10_2025(testCase.profile);
      expect(result).toEqual(
        new ResultInterest(testCase.expectedResult, testCase.profile.Savings),
      );
    });
  }
};

describe("CIMB FastSaver (Oct 2025) — prevailing tiers", () => {
  runCases([
    {
      caseName: "No savings earns nothing",
      profile: NewProfile({}),
      expectedResult: 0,
    },
    {
      caseName: "First tier earns 0.50%",
      profile: NewProfile({ Savings: 10_000 }),
      expectedResult: 50,
    },
    {
      caseName: "At the first tier boundary, 0.50% on S$25,000",
      profile: NewProfile({ Savings: 25_000 }),
      expectedResult: 125,
    },
    {
      caseName: "S$1 above the first tier earns 1.08% on that S$1",
      profile: NewProfile({ Savings: 25_001 }),
      expectedResult: 125.0108,
    },
    {
      caseName: "At S$50,000: 0.50% + 1.08%",
      profile: NewProfile({ Savings: 50_000 }),
      expectedResult: 395,
    },
    {
      caseName: "At the S$75,000 boundary: 0.50% + 1.08% + 1.58%",
      profile: NewProfile({ Savings: 75_000 }),
      expectedResult: 790,
    },
    {
      caseName: "Above S$75,000 earns 0.50% on the excess",
      profile: NewProfile({ Savings: 100_000 }),
      // 125 + 270 + 395 + 125
      expectedResult: 915,
    },
    {
      caseName: "No cap: S$1,000,000",
      profile: NewProfile({ Savings: 1_000_000 }),
      // (125 + 270 + 395) + 925,000 * 0.50%
      expectedResult: 5_415,
    },
  ]);
});

describe("CIMB FastSaver (Oct 2025) — salary and card bonuses", () => {
  runCases([
    {
      caseName: "Salary below S$1,000 earns no salary bonus",
      profile: NewProfile({ Savings: 25_000, Salary: 999 }),
      expectedResult: 125,
    },
    {
      caseName: "Salary of S$1,000 adds 0.50% on the first S$25,000",
      profile: NewProfile({ Savings: 25_000, Salary: 1_000 }),
      // 125 + 25,000 * 0.50%
      expectedResult: 250,
    },
    {
      caseName: "Card spend below S$800 earns no card bonus",
      profile: NewProfile({ Savings: 25_000, Spending: 799 }),
      expectedResult: 125,
    },
    {
      caseName: "Card spend of S$800 adds 1.00% on the first S$25,000",
      profile: NewProfile({ Savings: 25_000, Spending: 800 }),
      // 125 + 25,000 * 1.00%
      expectedResult: 375,
    },
    {
      caseName: "Both bonuses stack: max 2.00% on the first S$25,000",
      profile: NewProfile({ Savings: 25_000, Salary: 1_000, Spending: 800 }),
      // 125 + 25,000 * 1.50%
      expectedResult: 500,
    },
    {
      caseName: "Bonuses are capped at the first S$25,000 (S$50,000 balance)",
      profile: NewProfile({ Savings: 50_000, Salary: 1_000, Spending: 800 }),
      // 395 + 25,000 * 1.50%
      expectedResult: 770,
    },
    {
      caseName: "Bonuses are capped at the first S$25,000 (S$100,000 balance)",
      profile: NewProfile({ Savings: 100_000, Salary: 1_000, Spending: 800 }),
      // 915 + 25,000 * 1.50%
      expectedResult: 1_290,
    },
    {
      caseName: "Bonuses on a balance inside the first tier",
      profile: NewProfile({ Savings: 10_000, Salary: 1_000, Spending: 800 }),
      // 50 + 10,000 * 1.50%
      expectedResult: 200,
    },
  ]);
});
