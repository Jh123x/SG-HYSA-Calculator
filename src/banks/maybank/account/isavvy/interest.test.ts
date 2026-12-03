import { ResultInterest } from "../../../../types/interest_result";
import { type Profile, NewProfile } from "../../../../types/profile";

import { maybank_isavvy_06_2026 } from "./interest";

interface testCase {
  caseName: string;
  profile: Profile;
  expectedResult: number;
}

describe("Maybank iSAVvy Interest rates (Post 06/26)", () => {
  const testCases: Array<testCase> = [
    {
      caseName: "No savings",
      profile: NewProfile({ Savings: 0 }),
      expectedResult: 0,
    },
    {
      caseName: "$2,000 (below $5K → 0.1875%)",
      profile: NewProfile({ Savings: 2000 }),
      expectedResult: 3.75, // 2000 * 0.1875%
    },
    {
      caseName: "$4,500 (below $5K → 0.1875%)",
      profile: NewProfile({ Savings: 4500 }),
      expectedResult: 8.4375, // 4500 * 0.1875% = 8.4375
    },
    {
      caseName: "$5,000 (boundary → 0.30%)",
      profile: NewProfile({ Savings: 5_000 }),
      expectedResult: 15.0, // 5000 * 0.30%
    },
    {
      caseName: "$25,000 ($5K-$50K → 0.30%)",
      profile: NewProfile({ Savings: 25_000 }),
      expectedResult: 75.0, // 25000 * 0.30%
    },
    {
      caseName: "$50,000 (boundary → 0.38%)",
      profile: NewProfile({ Savings: 50_000 }),
      expectedResult: 190.0, // 50000 * 0.38%
    },
    {
      caseName: "$75,000 (≥$50K → 0.38%)",
      profile: NewProfile({ Savings: 75_000 }),
      expectedResult: 285.0, // 75000 * 0.38%
    },
    {
      caseName: "$120,000 (≥$50K → 0.38%)",
      profile: NewProfile({ Savings: 120_000 }),
      expectedResult: 456.0, // 120000 * 0.38%
    },
    {
      caseName: "$250,000 (≥$50K → 0.38%)",
      profile: NewProfile({ Savings: 250_000 }),
      expectedResult: 950.0, // 250000 * 0.38%
    },
  ];

  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = maybank_isavvy_06_2026(tc.profile);
      expect(result.toYearly()).toBeCloseTo(tc.expectedResult, 2);
    });
  }
});
