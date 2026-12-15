import { ResultInterest } from "@/types/interest_result";
import { NewProfile, type Profile } from "@/types/profile";
import {
  rhb_high_yield_savings_plus_06_2025,
  rhb_high_yield_savings_plus_01_2026,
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
        Age: testCase.age ?? 16,
      });
      expect(interestFn(profile)).toEqual(
        new ResultInterest(testCase.expectedResult, testCase.savings),
      );
    });
  }
};

describe("RHB High Yield Savings Plus (Jun 2025)", () => {
  runCases(rhb_high_yield_savings_plus_06_2025, [
    { caseName: "No savings earns nothing", savings: 0, expectedResult: 0 },
    {
      caseName: "First tier earns 1.20%",
      savings: 50_000,
      expectedResult: 600,
    },
    {
      caseName: "At S$75,000: 1.20% + 1.30%",
      savings: 75_000,
      // 600 + 325
      expectedResult: 925,
    },
    {
      caseName: "At S$100,000: 1.20% + 1.30% + 1.40%",
      savings: 100_000,
      // 600 + 325 + 350
      expectedResult: 1_275,
    },
    {
      caseName: "Above S$100,000 earns 1.50% on the excess",
      savings: 200_000,
      // 1,275 + 1,500
      expectedResult: 2_775,
    },
  ]);
});

describe("RHB High Yield Savings Plus (Jan 2026)", () => {
  runCases(rhb_high_yield_savings_plus_01_2026, [
    { caseName: "No savings earns nothing", savings: 0, expectedResult: 0 },
    {
      caseName: "Applications under age 16 are not eligible",
      savings: 10_000,
      age: 15,
      expectedResult: 0,
    },
    {
      caseName: "First tier earns 0.70%",
      savings: 10_000,
      expectedResult: 70,
    },
    {
      caseName: "At the first tier boundary, 0.70% on S$50,000",
      savings: 50_000,
      expectedResult: 350,
    },
    {
      caseName: "S$1 above the first tier earns 0.80% on that S$1",
      savings: 50_001,
      expectedResult: 350.008,
    },
    {
      caseName: "At S$75,000: 0.70% + 0.80%",
      savings: 75_000,
      expectedResult: 550,
    },
    {
      caseName: "At the S$100,000 boundary: 0.70% + 0.80% + 0.90%",
      savings: 100_000,
      expectedResult: 775,
    },
    {
      caseName: "Above S$100,000 earns 1.00% on the excess",
      savings: 200_000,
      // 775 + 1,000
      expectedResult: 1_775,
    },
  ]);
});
