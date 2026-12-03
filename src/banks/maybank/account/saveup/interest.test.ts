import { ResultInterest } from "../../../../types/interest_result";
import { type Profile, NewProfile } from "../../../../types/profile";

import {
  maybank_save_up_10_2025,
  maybank_save_up_06_2026,
} from "./interest";

interface testCase {
  caseName: string;
  profile: Profile;
  expectedResult: number;
}

describe("Maybank SaveUp Interest rates (Pre 06/26)", () => {
  const testCases: Array<testCase> = [
    {
      caseName: "No $$ is empty",
      profile: NewProfile({}),
      expectedResult: 0,
    },
    {
      caseName: "1k + Save only",
      profile: NewProfile({
        Savings: 1000,
        Salary: 2000,
      }),
      expectedResult: 3.5,
    },
    {
      caseName: "5k + Spending",
      profile: NewProfile({
        Savings: 5000,
        Spending: 500,
      }),
      expectedResult: 21.5,
    },
    {
      caseName: "10k + Invest",
      profile: NewProfile({
        Savings: 10_000,
        Investment: 25_000,
      }),
      expectedResult: 49,
    },
    {
      caseName: "20k + Insure",
      profile: NewProfile({
        Savings: 20_000,
        Insurance: 5000,
      }),
      expectedResult: 104,
    },
    {
      caseName: "30k + Loan",
      profile: NewProfile({
        Savings: 30_000,
        LoanInstallment: 10_000,
      }),
      expectedResult: 159,
    },
    {
      caseName: "50k 2 product",
      profile: NewProfile({
        Savings: 50_000,
        LoanInstallment: 10_000,
        Insurance: 5000,
      }),
      expectedResult: 619,
    },
    {
      caseName: "50k 3 product",
      profile: NewProfile({
        Savings: 50_000,
        LoanInstallment: 10_000,
        Insurance: 5000,
        Salary: 2000,
      }),
      expectedResult: 1494,
    },
    {
      caseName: "75k > 3 products",
      profile: NewProfile({
        Savings: 75_000,
        LoanInstallment: 10_000,
        Spending: 500,
        Insurance: 5000,
        Salary: 2000,
      }),
      expectedResult: 2494,
    },
  ];

  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = maybank_save_up_10_2025(tc.profile);
      expect(result).toEqual(
        new ResultInterest(tc.expectedResult, tc.profile.Savings),
      );
    });
  }
});

describe("Maybank SaveUp Interest rates (Post 06/26)", () => {
  const testCases: Array<testCase> = [
    {
      caseName: "No savings",
      profile: NewProfile({ Savings: 0 }),
      expectedResult: 0,
    },
    {
      caseName: "$1,000",
      profile: NewProfile({ Savings: 1000 }),
      expectedResult: 1.875, // 1000 * 0.1875%
    },
    {
      caseName: "$5,000",
      profile: NewProfile({ Savings: 5000 }),
      expectedResult: 10.625, // 3000*0.1875% + 2000*0.25%
    },
    {
      caseName: "$10,000",
      profile: NewProfile({ Savings: 10_000 }),
      expectedResult: 23.125, // 3000*0.1875% + 7000*0.25%
    },
    {
      caseName: "$50,000",
      profile: NewProfile({ Savings: 50_000 }),
      expectedResult: 123.125, // 3000*0.1875% + 47000*0.25%
    },
    {
      caseName: "$75,000",
      profile: NewProfile({ Savings: 75_000 }),
      expectedResult: 201.25, // 3000*0.1875% + 47000*0.25% + 25000*0.3125%
    },
  ];

  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = maybank_save_up_06_2026(tc.profile);
      expect(result.toYearly()).toBeCloseTo(tc.expectedResult, 2);
    });
  }
});
