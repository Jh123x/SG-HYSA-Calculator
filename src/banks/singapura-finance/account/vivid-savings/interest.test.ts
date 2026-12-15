import { ResultInterest } from "@/types/interest_result";
import { NewProfile, type Profile } from "@/types/profile";
import {
  singapura_vivid_10_2025,
  singapura_vivid_12_2026,
} from "./interest";

interface TestCase {
  caseName: string;
  savings: number;
  age?: number;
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
        Age: testCase.age ?? 18,
      });
      expect(interestFn(profile)).toEqual(
        new ResultInterest(testCase.expectedResult, testCase.savings),
      );
    });
  }
};

describe("Singapura Finance Vivid Savings (Oct 2025)", () => {
  runCases(singapura_vivid_10_2025, [
    { caseName: "No savings earns nothing", savings: 0, expectedResult: 0 },
    {
      caseName: "First $10,000 earns 0.60%",
      savings: 10_000,
      expectedResult: 60,
    },
    {
      caseName: "At S$200,000 the tiered rates apply",
      savings: 200_000,
      // 60 + 190,000 * 1.28%
      expectedResult: 2_492,
    },
    {
      caseName: "Above S$200,000 the entire balance earns 0.60%",
      savings: 250_000,
      expectedResult: 1_500,
    },
  ]);
});

describe("Singapura Finance Vivid Savings (Dec 2026)", () => {
  runCases(singapura_vivid_12_2026, [
    { caseName: "No savings earns nothing", savings: 0, expectedResult: 0 },
    {
      caseName: "Applications under age 18 are not eligible",
      savings: 10_000,
      age: 17,
      expectedResult: 0,
    },
    {
      caseName: "Balances below the S$200 minimum earn nothing",
      savings: 199,
      expectedResult: 0,
    },
    {
      caseName: "At the S$200 minimum, the first tier earns 0.88%",
      savings: 200,
      expectedResult: 1.76,
    },
    {
      caseName: "First $10,000 earns 0.88%",
      savings: 10_000,
      expectedResult: 88,
    },
    {
      caseName: "At S$100,000: 0.88% + 1.68%",
      savings: 100_000,
      // 88 + 90,000 * 1.68%
      expectedResult: 1_600,
    },
    {
      caseName: "At the S$200,000 boundary the tiered rates still apply",
      savings: 200_000,
      // 88 + 190,000 * 1.68%
      expectedResult: 3_280,
    },
    {
      caseName: "S$1 above S$200,000 re-prices the entire balance to 1.18%",
      savings: 200_001,
      expectedResult: 2_360.0118,
    },
    {
      caseName: "At S$250,000 the entire balance earns 1.18%",
      savings: 250_000,
      expectedResult: 2_950,
    },
  ]);
});
