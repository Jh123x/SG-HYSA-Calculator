import { describe, expect, it } from "vitest";
import { NewProfile } from "@/types/profile";
import { ResultInterest } from "@/types/interest_result";
import {
  uob_stash_interest_07_2025,
  uob_stash_interest_11_2026,
  uob_stash_interest_12_2025,
} from "./interest";

interface testCase {
  caseName: string;
  savings: number;
  expectedResult: number;
}

describe("UOB Stash Interest rates (July 2025)", () => {
  const testCases: Array<testCase> = [
    { caseName: "No savings", savings: 0, expectedResult: 0 },
    { caseName: "First tier balance", savings: 10_000, expectedResult: 5 },
    { caseName: "Second tier balance", savings: 40_000, expectedResult: 485 },
    { caseName: "Third tier balance", savings: 70_000, expectedResult: 1145 },
    { caseName: "Max bonus tier", savings: 100_000, expectedResult: 2045 },
    { caseName: "Above the bonus cap", savings: 250_000, expectedResult: 2120 },
  ];

  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = uob_stash_interest_07_2025(
        NewProfile({ Savings: tc.savings }),
      );
      expect(result).toEqual(new ResultInterest(tc.expectedResult, tc.savings));
    });
  }
});

describe("UOB Stash Interest rates (December 2025)", () => {
  const testCases: Array<testCase> = [
    { caseName: "No savings", savings: 0, expectedResult: 0 },
    { caseName: "First tier balance", savings: 10_000, expectedResult: 5 },
    { caseName: "Second tier balance", savings: 40_000, expectedResult: 425 },
    { caseName: "Third tier balance", savings: 70_000, expectedResult: 905 },
    { caseName: "Max bonus tier", savings: 100_000, expectedResult: 1505 },
    { caseName: "Above the bonus cap", savings: 250_000, expectedResult: 1580 },
  ];

  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = uob_stash_interest_12_2025(
        NewProfile({ Savings: tc.savings }),
      );
      expect(result).toEqual(new ResultInterest(tc.expectedResult, tc.savings));
    });
  }
});

describe("UOB Stash Interest rates (November 2026)", () => {
  const testCases: Array<testCase> = [
    { caseName: "No savings", savings: 0, expectedResult: 0 },
    { caseName: "First tier balance", savings: 10_000, expectedResult: 5 },
    { caseName: "Second tier balance", savings: 40_000, expectedResult: 455 },
    { caseName: "Third tier balance", savings: 70_000, expectedResult: 1025 },
    { caseName: "Max bonus tier", savings: 100_000, expectedResult: 1925 },
    { caseName: "Above the bonus cap", savings: 250_000, expectedResult: 2000 },
  ];

  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = uob_stash_interest_11_2026(
        NewProfile({ Savings: tc.savings }),
      );
      expect(result).toEqual(new ResultInterest(tc.expectedResult, tc.savings));
    });
  }
});
