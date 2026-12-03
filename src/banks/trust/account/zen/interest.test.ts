import { ResultInterest } from "../../../../types/interest_result";
import { type Profile, NewProfile } from "../../../../types/profile";

import { trust_bank_zen_06_2026 } from "./interest";

interface testCases {
  name: string;
  profile: Profile;
  expectedInterest: ResultInterest;
}

describe("trust_bank_zen_06_2026", () => {
  const tests: testCases[] = [
    {
      name: "100k flat 0.4%",
      profile: NewProfile({ Savings: 100_000 }),
      expectedInterest: new ResultInterest(400, 100_000),
    },
    {
      name: "1.2M flat 0.4%",
      profile: NewProfile({ Savings: 1_200_000 }),
      expectedInterest: new ResultInterest(4800, 1_200_000),
    },
    {
      name: "0 balance",
      profile: NewProfile({ Savings: 0 }),
      expectedInterest: new ResultInterest(0, 0),
    },
    {
      name: "above 1.2M gets base rate on excess",
      profile: NewProfile({ Savings: 1_300_000 }),
      // 0.4% on 1.2M = 4800 + 0.05% on 100k = 50 → 4850
      expectedInterest: new ResultInterest(4850, 1_300_000),
    },
  ];

  for (const testCase of tests) {
    it(testCase.name, () => {
      const result = trust_bank_zen_06_2026(testCase.profile);
      expect(result).toEqual(testCase.expectedInterest);
    });
  }
});
