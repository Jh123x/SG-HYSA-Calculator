import { ResultInterest } from "../types/interest_result";
import { NewProfile, type Profile } from "../types/profile";
import {
  hsbc_ega_03_2025,
  hsbc_ega_07_2026,
  hsbc_ega_11_2026,
} from "./hsbc_ega";

interface TestCase {
  caseName: string;
  profile: Profile;
  expectedResult: number;
}

const runCases = (
  cases: Array<TestCase>,
  interestFn: (profile: Profile) => ResultInterest = hsbc_ega_11_2026,
) => {
  for (const testCase of cases) {
    it(testCase.caseName, () => {
      const result = interestFn(testCase.profile);
      expect(result).toEqual(
        new ResultInterest(testCase.expectedResult, testCase.profile.Savings),
      );
    });
  }
};

describe("HSBC Everyday Global (Mar 2025) — Everyday+ Rewards", () => {
  runCases([
    {
      caseName: "No savings earns nothing",
      profile: NewProfile({}),
      expectedResult: 0,
    },
    {
      caseName: "0.05% base applies to the entire balance",
      profile: NewProfile({ Savings: 100_000 }),
      expectedResult: 50,
    },
    {
      caseName: "0.05% base has no upper cap",
      profile: NewProfile({ Savings: 200_000 }),
      expectedResult: 100,
    },
    {
      caseName: "Everyday+ top-up bonus is not modelled",
      profile: NewProfile({
        Savings: 100_000,
        MonthlyAccIncrease: 10_000,
      }),
      expectedResult: 50,
    },
    {
      caseName: "Negative account increment does not change the base rate",
      profile: NewProfile({
        Savings: 100_000,
        MonthlyAccIncrease: -10_000,
      }),
      expectedResult: 50,
    },
  ], hsbc_ega_03_2025);
});

describe("HSBC Everyday Global (Jul 2026) — base only", () => {
  runCases([
    {
      caseName: "No savings earns nothing",
      profile: NewProfile({}),
      expectedResult: 0,
    },
    {
      caseName: "0.01% base applies to the entire balance",
      profile: NewProfile({ Savings: 100_000 }),
      expectedResult: 10,
    },
    {
      caseName: "0.01% has no upper cap",
      profile: NewProfile({ Savings: 200_000 }),
      expectedResult: 20,
    },
    {
      caseName: "Top-ups no longer earn the Everyday+ bonus",
      profile: NewProfile({
        Savings: 100_000,
        MonthlyAccIncrease: 10_000,
      }),
      expectedResult: 10,
    },
    {
      caseName: "Rewards+ categories do not apply yet",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
        Insurance: 12_000,
        OneTimeLoan: 500_000,
      }),
      expectedResult: 10,
    },
  ], hsbc_ega_07_2026);
});

describe("HSBC Everyday Global (Nov 2026) — base interest", () => {
  runCases([
    {
      caseName: "No savings earns nothing",
      profile: NewProfile({}),
      expectedResult: 0,
    },
    {
      caseName: "0.01% applies to the entire balance",
      profile: NewProfile({ Savings: 100_000 }),
      expectedResult: 10,
    },
    {
      caseName: "0.01% has no upper cap",
      profile: NewProfile({ Savings: 200_000 }),
      expectedResult: 20,
    },
  ]);
});

describe("HSBC Everyday Global (Nov 2026) — Rewards+ categories", () => {
  runCases([
    {
      caseName: "Salary ≥ S$5,000 adds 1.50%",
      profile: NewProfile({ Savings: 100_000, Salary: 5_000 }),
      expectedResult: 1_510,
    },
    {
      caseName: "Eligible transactions add 0.25%",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
      }),
      expectedResult: 1_760,
    },
    {
      caseName: "Investments add 1.50%",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
      }),
      expectedResult: 3_260,
    },
    {
      caseName: "Insurance adds 1.50%",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
        Insurance: 12_000,
      }),
      expectedResult: 4_760,
    },
    {
      caseName: "New home loan adds 1.25%",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
        Insurance: 12_000,
        OneTimeLoan: 500_000,
      }),
      expectedResult: 6_010,
    },
    {
      caseName: "All categories at S$50,000 savings",
      profile: NewProfile({
        Savings: 50_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
        Insurance: 12_000,
        OneTimeLoan: 500_000,
      }),
      expectedResult: 3_005,
    },
    {
      caseName: "All categories with no savings earns nothing",
      profile: NewProfile({
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
        Insurance: 12_000,
        OneTimeLoan: 500_000,
      }),
      expectedResult: 0,
    },
  ]);
});

describe("HSBC Everyday Global (Nov 2026) — thresholds", () => {
  runCases([
    {
      caseName: "Salary just below S$5,000 does not qualify",
      profile: NewProfile({ Savings: 100_000, Salary: 4_999 }),
      expectedResult: 10,
    },
    {
      caseName: "Salary at S$5,000 qualifies",
      profile: NewProfile({ Savings: 100_000, Salary: 5_000 }),
      expectedResult: 1_510,
    },
    {
      caseName: "Spending just below S$1,000 does not qualify",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 999,
      }),
      expectedResult: 1_510,
    },
    {
      caseName: "Spending at S$1,000 qualifies",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
      }),
      expectedResult: 1_760,
    },
    {
      caseName: "Investment just below S$50,000 does not qualify",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 49_999,
      }),
      expectedResult: 1_760,
    },
    {
      caseName: "Investment at S$50,000 qualifies",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
      }),
      expectedResult: 3_260,
    },
    {
      caseName: "Insurance just below S$12,000 does not qualify",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
        Insurance: 11_999,
      }),
      expectedResult: 3_260,
    },
    {
      caseName: "Insurance at S$12,000 qualifies",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
        Insurance: 12_000,
      }),
      expectedResult: 4_760,
    },
    {
      caseName: "Loan just below S$500,000 does not qualify",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
        Insurance: 12_000,
        OneTimeLoan: 499_999,
      }),
      expectedResult: 4_760,
    },
    {
      caseName: "Loan at S$500,000 qualifies",
      profile: NewProfile({
        Savings: 100_000,
        Salary: 5_000,
        Spending: 1_000,
        Investment: 50_000,
        Insurance: 12_000,
        OneTimeLoan: 500_000,
      }),
      expectedResult: 6_010,
    },
  ]);
});

describe("HSBC Everyday Global (Nov 2026) — S$100,000 boosted-rate cap", () => {
  const maxProfile = {
    Salary: 5_000,
    Spending: 1_000,
    Investment: 50_000,
    Insurance: 12_000,
    OneTimeLoan: 500_000,
  };

  runCases([
    {
      caseName: "6.01% on the first S$100,000",
      profile: NewProfile({ Savings: 100_000, ...maxProfile }),
      expectedResult: 6_010,
    },
    {
      caseName: "Balance above the cap only earns the base 0.01%",
      profile: NewProfile({ Savings: 150_000, ...maxProfile }),
      expectedResult: 6_015,
    },
    {
      caseName: "S$200,000 with all bonuses",
      profile: NewProfile({ Savings: 200_000, ...maxProfile }),
      expectedResult: 6_020,
    },
  ]);
});
