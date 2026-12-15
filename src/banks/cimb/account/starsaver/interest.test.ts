import { ResultInterest } from "@/types/interest_result";
import { NewProfile, type Profile } from "@/types/profile";
import { cimb_starsaver_10_2025 } from "./interest";

interface TestCase {
  caseName: string;
  savings: number;
  age?: number;
  expectedResult: number;
}

const testCases: Array<TestCase> = [
  { caseName: "No savings earns nothing", savings: 0, expectedResult: 0 },
  {
    caseName: "Applications under age 16 are not eligible",
    savings: 10_000,
    age: 15,
    expectedResult: 0,
  },
  {
    caseName: "Balances below S$1,000 earn nothing",
    savings: 999,
    expectedResult: 0,
  },
  {
    caseName: "At S$1,000 the first tier earns 0.50%",
    savings: 1_000,
    expectedResult: 5,
  },
  {
    caseName: "First S$100,000 earns 0.50%",
    savings: 100_000,
    expectedResult: 500,
  },
  {
    caseName: "S$1 above S$100,000 starts the 1.08% band",
    savings: 100_001,
    expectedResult: 500.0108,
  },
  {
    caseName: "At S$250,000: 0.50% + 1.08%",
    savings: 250_000,
    // 500 + 150,000 * 1.08%
    expectedResult: 2_120,
  },
  {
    caseName: "At S$1,000,000 all three higher bands apply",
    savings: 1_000_000,
    // 500 + 1,620 + 750,000 * 1.58%
    expectedResult: 13_970,
  },
  {
    caseName: "At S$5,000,000 the 0.80% band applies up to the boundary",
    savings: 5_000_000,
    // 13,970 + 4,000,000 * 0.80%
    expectedResult: 45_970,
  },
  {
    caseName: "Above S$5,000,000 earns 0.50% on the excess",
    savings: 6_000_000,
    expectedResult: 50_970,
  },
];

describe("CIMB StarSaver (Oct 2025)", () => {
  for (const testCase of testCases) {
    it(testCase.caseName, () => {
      const profile: Profile = NewProfile({
        Savings: testCase.savings,
        Age: testCase.age ?? 16,
      });
      expect(cimb_starsaver_10_2025(profile)).toEqual(
        new ResultInterest(testCase.expectedResult, testCase.savings),
      );
    });
  }
});
