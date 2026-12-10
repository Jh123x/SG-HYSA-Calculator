import { AccountInfo } from "@/banks/core/account_info";

export class GxsSavingsInfo extends AccountInfo {
  constructor() {
    super({
      slug: "gxs-savings-account",
      routeSegment: "savings-account",
      name: "GXS Savings",
      url: "https://www.gxs.com.sg/savings-account",
      description:
        "Calculated using a 3-month Boost Pocket: 0.88% base + 0.62% bonus = 1.50% p.a. on up to $95,000 (up to 8 pockets; tenures 1/3/4/8/12/18 months, max 2.0% p.a. on 18-month). Remaining balance sits in the Main Account at 0.88% p.a. (Saving Pockets are a limited-time promo and not modelled).\n**Note: The max amount deposited depends on individual (up to $95,000)**\nView other [Notices here](https://www.gxs.com.sg/notices)",
      intro:
        "GXS Savings models a three-month Boost Pocket on the first S$85,000, with the rest of the balance held in the lower-rate Main Account. The account needs only S$200 to start earning, and the calculator leaves out the limited-time Saving Pockets promo, so the result reflects the standing Boost Pocket arrangement.",
    });
  }
}
