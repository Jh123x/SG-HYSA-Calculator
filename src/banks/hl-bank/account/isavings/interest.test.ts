import { ResultInterest } from "@/types/interest_result";
import { NewProfile, type Profile } from "@/types/profile";
import { hl_bank_isavings_11_2025 } from "./interest";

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
    caseName: "First tier earns 1.00%",
    savings: 20_000,
    expectedResult: 200,
  },
  {
    caseName: "At S$50,000: 1.00% + 0.68%",
    savings: 50_000,
    // 200 + 30,000 * 0.68%
    expectedResult: 404,
  },
  {
    caseName: "At S$200,000: 1.00% + 0.68%",
    savings: 200_000,
    // 200 + 180,000 * 0.68%
    expectedResult: 1_424,
  },
  {
    caseName: "S$1 above S$200,000 starts the 1.08% band",
    savings: 200_001,
    expectedResult: 1_424.0108,
  },
  {
    caseName: "At S$3,000,000 all three higher bands apply",
    savings: 3_000_000,
    // 200 + 1,224 + 2,800,000 * 1.08%
    expectedResult: 31_664,
  },
  {
    caseName: "Above S$3,000,000 earns 0.08% on the excess",
    savings: 4_000_000,
    // 31,664 + 1,000,000 * 0.08%
    expectedResult: 32_464,
  },
];

describe("HL Bank iSavings (Nov 2025)", () => {
  for (const testCase of testCases) {
    it(testCase.caseName, () => {
      const profile: Profile = NewProfile({
        Savings: testCase.savings,
        Age: testCase.age ?? 16,
      });
      expect(hl_bank_isavings_11_2025(profile)).toEqual(
        new ResultInterest(testCase.expectedResult, testCase.savings),
      );
    });
  }
});
