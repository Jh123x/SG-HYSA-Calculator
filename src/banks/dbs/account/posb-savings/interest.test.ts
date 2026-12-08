import { describe, expect, it } from "vitest";
import { NewProfile } from "@/types/profile";
import { ResultInterest } from "@/types/interest_result";
import { posb_savings_interest_05_2024 } from "./interest";

interface testCase {
  caseName: string;
  savings: number;
  expectedResult: number;
}

describe("POSB Savings interest rates (May 2024)", () => {
  const testCases: Array<testCase> = [
    { caseName: "No savings", savings: 0, expectedResult: 0 },
    { caseName: "Small balance", savings: 1_000, expectedResult: 0.5 },
    { caseName: "Typical balance", savings: 10_000, expectedResult: 5 },
    { caseName: "Six figures", savings: 100_000, expectedResult: 50 },
    { caseName: "Seven figures", savings: 1_000_000, expectedResult: 500 },
  ];

  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = posb_savings_interest_05_2024(
        NewProfile({ Savings: tc.savings }),
      );
      expect(result).toEqual(new ResultInterest(tc.expectedResult, tc.savings));
    });
  }
});
