import { ResultInterest } from "../../../../types/interest_result";
import { NewProfile } from "../../../../types/profile";
import { dbs_multiplier_interest } from "./interest";

interface testCase {
  caseName: string;

  savings: number;
  salary: number;
  age: number;
  spending?: number;
  loanInstallment?: number;
  insurance?: number;
  investment?: number;

  expectedResult: number;
}

describe("DBS Interest rates", () => {
  const testCases: Array<testCase> = [
    {
      caseName: "less than 18 year old not eligible",
      savings: 200_000,
      salary: 1800,
      spending: 500,
      age: 17,

      expectedResult: 0,
    },
    {
      caseName: "First Jobber",
      savings: 100_000,
      salary: 3500,
      spending: 200,
      // DBS's example invests S$100/month, i.e. S$1,200/year here.
      investment: 1200,
      age: 21,

      expectedResult: 2100,
    },
    {
      caseName: "Investment below the S$100/month minimum does not count",
      savings: 100_000,
      salary: 1000,
      spending: 100,
      investment: 1000,
      age: 30,

      // 1,000/yr is 83.33/month, below DBS's RSP minimum, so the investment
      // opens no category and the spending-only 1.8% applies.
      expectedResult: 925,
    },
    {
      caseName: "Married couple family (Rachel)",
      savings: 100_000,
      salary: 11_000,
      spending: 5000,
      loanInstallment: 3000,
      age: 25,

      expectedResult: 2200,
    },
    {
      caseName: "Married couple family (Bryan)",
      savings: 100_000,
      salary: 11_000,
      spending: 3000,
      loanInstallment: 3000,
      insurance: 1000,
      age: 25,

      expectedResult: 2500,
    },
    {
      caseName: "Full time NSF",
      savings: 50_000,
      salary: 755,
      spending: 100,
      age: 18,
      expectedResult: 900,
    },
    {
      caseName: "University Student",
      salary: 0,
      spending: 100,
      savings: 50_000,
      age: 21,

      expectedResult: 750,
    },
    {
      caseName: "Yearly investment counts at 1/12 per month",
      savings: 100_000,
      salary: 1000,
      spending: 100,
      investment: 60_000,
      age: 30,

      // 60,000/yr -> 5,000/month, so 6,100 eligible (tier 1) and 2 =>
      // categories (spending + investment) pay 2.1% rather than tier 3.
      expectedResult: 2100,
    },
    {
      caseName: "Yearly insurance counts at 1/12 per month",
      savings: 100_000,
      salary: 6000,
      spending: 100,
      insurance: 120_000,
      age: 30,

      // 120,000/yr -> 10,000/month, so 16,100 eligible (tier 2) and 2 =>
      // categories pay 2.2% rather than the tier 3 rate.
      expectedResult: 2200,
    },
    {
      caseName: "Retiree",
      savings: 100_000,
      salary: 700,
      spending: 200,
      age: 65,

      expectedResult: 900 + 25,
    },
  ];
  for (const tc of testCases) {
    it(tc.caseName, () => {
      const result = dbs_multiplier_interest(
        NewProfile({
          Savings: tc.savings,
          Salary: tc.salary,
          Spending: tc.spending,
          Investment: tc.investment,
          Insurance: tc.insurance,
          Age: tc.age,
          LoanInstallment: tc.loanInstallment,
        }),
      );

      expect(result).toEqual(new ResultInterest(tc.expectedResult, tc.savings));
    });
  }
});
