import { AccountInfo } from "@/banks/core/account_info";

export class HlfPremiumSaverInfo extends AccountInfo {
  constructor() {
    super({
      slug: "hong-leong-finance-premium-saver",
      routeSegment: "premium-saver",
      name: "Hong Leong Finance Premium SAVER",
      url: "https://www.hlf.com.sg/personal/deposits/premium-saver-savings-account.php",
      description:
        "Entire balance earns one rate: 1.20% ($500 to <$200K), 1.08% ($200K to <$1M), 0.88% ($1M to $5M).\nNo salary credit, card spend, GIRO or fall-below fee. Minimum age 15.",
      intro:
        "Hong Leong Finance's Premium SAVER is a no-conditions account, but the rate applies to the whole balance and drops as the balance crosses S$200,000 and S$1 million. The calculator requires the S$500 minimum and models the published savings tiers, not fixed-deposit promotions.",
    });
  }
}
