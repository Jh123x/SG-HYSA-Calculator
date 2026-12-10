import { AccountInfo } from "@/banks/core/account_info";

export class CitiInterestBoosterInfo extends AccountInfo {
  constructor() {
    super({
      slug: "citi-interest-booster-account",
      routeSegment: "interest-booster-account",
      name: "Citi Interest Booster",
      url: "https://www1.citibank.com.sg/wealth-management/citi-plus/citi-interest-booster-account",
      description:
        "Open to anyone 18+ via Citi Plus (no Citigold requirement).\nBase 1.5% on first $50K (0.01% above).\nBonus missions (capped at first $50K): Spend $500 +0.2%, Invest $1K +0.6%, Insurance $5K +0.6%, Home loan $500K +0.8%, ADB +$1.5K +0.2%, birthday month +0.1%.\nMax 4.0% p.a.",
      intro:
        "Citi Interest Booster pays a base rate on the first S$50,000 and lets six separate missions add to it, including card spending, investing, insurance, a home loan, a rising balance and a birthday-month bonus. The extra interest stops at S$50,000 and the account is open to adults aged 18 and over, so the calculator adds only the missions your profile meets.",
    });
  }
}
