import { AccountInfo } from "@/banks/core/account_info";

export class UobStashInfo extends AccountInfo {
  constructor() {
    super({
      slug: "uob-stash-account",
      routeSegment: "stash-account",
      name: "UOB Stash",
      url: "https://www.uob.com.sg/personal/save/savings-accounts/stash-account.page",
      description:
        "Bonus interest is earned on the first S$100,000 when your monthly average balance is maintained or increased versus the previous month. If it falls, only the 0.05% base rate applies.\nThe first S$10,000 and balances above S$100,000 always earn 0.05%.",
    });
  }
}
