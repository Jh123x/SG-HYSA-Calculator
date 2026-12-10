import { AccountInfo } from "@/banks/core/account_info";

/**
 * Mari Savings account metadata.
 *
 * The description quotes the current base rate, so the account passes it in:
 * the account owns the rate history and derives the live rate from it.
 */
export class MariSavingsInfo extends AccountInfo {
  constructor(baseRate: string) {
    super({
      slug: "mari-savings-account",
      routeSegment: "savings-account",
      name: "Mari Savings",
      url: "https://www.maribank.sg/product/mari-savings-account/",
      description: `Base ${baseRate}% applies to the first $100,000 (nothing above).\nSalary credited (≥ S$500/mo): +0.20%\nShopeeVIP member: +0.40%\nMax 1.48% p.a. (excludes the 1.60% new-user bonus for the first 30 days)\nReferral code: **4QTP99MT**`,
      intro:
        "Mari Savings applies its rate to the first S$100,000 and stops there, so a balance above the cap earns no further interest in this model. Salary credit and Shopee VIP membership add small boosts, while the separate new-user bonus is left out because it lasts only a short introductory period.",
    });
  }
}
