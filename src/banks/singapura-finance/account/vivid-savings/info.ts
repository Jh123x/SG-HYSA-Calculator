import { AccountInfo } from "@/banks/core/account_info";

export class SingapuraFinanceVividSavingsInfo extends AccountInfo {
  constructor() {
    super({
      slug: "singapura-finance-vivid-savings",
      routeSegment: "vivid-savings",
      name: "Singapura Finance Vivid Savings",
      url: "https://singapurafinance.com.sg/personal/vivid-savings/",
      description:
        "First $10K earns 0.88%, the next $190K earns 1.68%; above $200K the entire balance earns 1.18%.\nNo salary credit or card spend. Minimum balance $200; minimum age 18.",
      intro:
        "Vivid Savings pays a lower rate on the first S$10,000 and a higher rate on the rest of the first S$200,000, but crossing S$200,000 re-prices the whole balance to a lower rate. The calculator applies the published daily-balance tiers and the S$200 minimum balance.",
    });
  }
}
