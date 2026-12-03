import { ResultInterest } from "../../../../types/interest_result";
import { type Profile, NewProfile } from "../../../../types/profile";

import { maybank_isavvy_plus_06_2026 } from "./interest";

interface testCase {
  caseName: string;
  profile: Profile;
  expectedResult: number;
}

describe("Maybank iSAVvy Plus Interest rates (06/26)", () => {
  const testCases: Array<testCase> = [
    {
      caseName: "No savings, no increase",
      profile: NewProfile({ Savings: 0 }),
      expectedResult: 0,
    },
    {
      caseName: "$2,000 — NO monthly increase → base rate only (0.1875%)",
      profile: NewProfile({ Savings: 2000, MonthlyAccIncrease: 0 }),
      expectedResult: 3.75, // 2000 * 0.1875%
    },
    {
      caseName: "$5,000 — boundary, NO increase → base rate only (0.30%)",
      profile: NewProfile({ Savings: 5_000, MonthlyAccIncrease: 0 }),
      expectedResult: 15.0, // 5000 * 0.30%
    },
    {
      caseName: "$10,000 — NO monthly increase → base rate only (0.30%)",
      profile: NewProfile({ Savings: 10_000, MonthlyAccIncrease: 0 }),
      expectedResult: 30.0, // 10000 * 0.30%
    },
    {
      caseName: "$50,000 — boundary, NO increase → base rate only (0.38%)",
      profile: NewProfile({ Savings: 50_000, MonthlyAccIncrease: 0 }),
      expectedResult: 190.0, // 50000 * 0.38%
    },
    {
      caseName: "$75,000 — NO monthly increase → base rate only (0.38%)",
      profile: NewProfile({ Savings: 75_000, MonthlyAccIncrease: 0 }),
      expectedResult: 285.0, // 75000 * 0.38%
    },
    {
      caseName: "$2,000 — WITH monthly increase → base rate only (0.1875%)",
      profile: NewProfile({ Savings: 2000, MonthlyAccIncrease: 100 }),
      expectedResult: 3.75, // 2000 * 0.1875% (bonus not included — paid every 6 months)
    },
    {
      caseName: "$10,000 — WITH monthly increase → base rate only (0.30%)",
      profile: NewProfile({ Savings: 10_000, MonthlyAccIncrease: 500 }),
      expectedResult: 30.0, // 10000 * 0.30% (bonus not included)
    },
    {
      caseName: "$75,000 — WITH monthly increase → base rate only (0.38%)",
      profile: NewProfile({ Savings: 75_000, MonthlyAccIncrease: 1000 }),
      expectedResult: 285.0, // 75000 * 0.38% (bonus not included)
    },
    {
      caseName: "$5,000 — negative ADB change → base rate only (0.30%)",
      profile: NewProfile({ Savings: 5_000, MonthlyAccIncrease: -200 }),
      expectedResult: 15.0, // 5000 * 0.30%
    },
    {
      caseName: "$50,000 — minimal positive increase ($1) → base rate only (0.38%)",
      profile: NewProfile({ Savings: 50_000, MonthlyAccIncrease: 1 }),
      expectedResult: 190.0, // 50000 * 0.38% (bonus not included)
    },
  ];

  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = maybank_isavvy_plus_06_2026(tc.profile);
      expect(result.toYearly()).toBeCloseTo(tc.expectedResult, 2);
    });
  }
});
