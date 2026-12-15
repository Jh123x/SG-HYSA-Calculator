import { ResultInterest } from "@/types/interest_result";
import { NewProfile, type Profile } from "@/types/profile";
import {
  singfinance_gosavers_08_2026,
  singfinance_gosavers_11_2026,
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

describe("SingFinance GoSavers (Aug 2026)", () => {
  runCases(singfinance_gosavers_08_2026, [
    { caseName: "No savings earns nothing", savings: 0, expectedResult: 0 },
    {
      caseName: "First tier earns 1.30%",
      savings: 100_000,
      expectedResult: 1_300,
    },
    {
      caseName: "At S$250,000: 1.30% on both of the first two bands",
      savings: 250_000,
      // 1,300 + 150,000 * 1.30%
      expectedResult: 3_250,
    },
    {
      caseName: "At S$400,000: the 1.28% band is included",
      savings: 400_000,
      // 3,250 + 150,000 * 1.28%
      expectedResult: 5_170,
    },
    {
      caseName: "At S$500,000: the 1.29% band is included",
      savings: 500_000,
      // 5,170 + 100,000 * 1.29%
      expectedResult: 6_460,
    },
    {
      caseName: "Above S$500,000 earns 1.30% on the excess",
      savings: 600_000,
      expectedResult: 7_760,
    },
  ]);
});

describe("SingFinance GoSavers (Nov 2026)", () => {
  runCases(singfinance_gosavers_11_2026, [
    { caseName: "No savings earns nothing", savings: 0, expectedResult: 0 },
    {
      caseName: "Applications under age 16 are not eligible",
      savings: 10_000,
      age: 15,
      expectedResult: 0,
    },
    {
      caseName: "First tier earns 1.60%",
      savings: 100_000,
      expectedResult: 1_600,
    },
    {
      caseName: "At S$250,000: 1.60% + 1.30%",
      savings: 250_000,
      // 1,600 + 150,000 * 1.30%
      expectedResult: 3_550,
    },
    {
      caseName: "At S$400,000: the 1.28% band is included",
      savings: 400_000,
      // 3,550 + 150,000 * 1.28%
      expectedResult: 5_470,
    },
    {
      caseName: "At S$500,000: the 1.29% band is included",
      savings: 500_000,
      // 5,470 + 100,000 * 1.29%
      expectedResult: 6_760,
    },
    {
      caseName: "Above S$500,000 earns 1.30% on the excess",
      savings: 600_000,
      expectedResult: 8_060,
    },
  ]);
});
