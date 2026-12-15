import { ResultInterest } from "@/types/interest_result";
import { NewProfile, type Profile } from "@/types/profile";
import { hlf_premium_saver_08_2025 } from "./interest";

interface TestCase {
  caseName: string;
  savings: number;
  age?: number;
  expectedResult: number;
}

const testCases: Array<TestCase> = [
  { caseName: "No savings earns nothing", savings: 0, expectedResult: 0 },
  {
    caseName: "Applications under age 15 are not eligible",
    savings: 10_000,
    age: 14,
    expectedResult: 0,
  },
  {
    caseName: "Balances below the S$500 minimum earn nothing",
    savings: 499,
    expectedResult: 0,
  },
  {
    caseName: "At the S$500 minimum, the full balance earns 1.20%",
    savings: 500,
    expectedResult: 6,
  },
  {
    caseName: "S$10,000 earns 1.20%",
    savings: 10_000,
    expectedResult: 120,
  },
  {
    caseName: "Below S$200,000 the full balance still earns 1.20%",
    savings: 199_999.99,
    expectedResult: 2_399.99988,
  },
  {
    caseName: "At S$200,000 the entire balance re-prices to 1.08%",
    savings: 200_000,
    expectedResult: 2_160,
  },
  {
    caseName: "At S$1,000,000 the entire balance re-prices to 0.88%",
    savings: 1_000_000,
    expectedResult: 8_800,
  },
  {
    caseName: "At S$5,000,000 the entire balance earns 0.88%",
    savings: 5_000_000,
    expectedResult: 44_000,
  },
];

describe("Hong Leong Finance Premium SAVER (Aug 2025)", () => {
  for (const testCase of testCases) {
    it(testCase.caseName, () => {
      const profile: Profile = NewProfile({
        Savings: testCase.savings,
        Age: testCase.age ?? 15,
      });
      expect(hlf_premium_saver_08_2025(profile)).toEqual(
        new ResultInterest(testCase.expectedResult, testCase.savings),
      );
    });
  }
});
