import { AccountInfo } from "@/banks/core/account_info";

export class HlBankISavingsInfo extends AccountInfo {
  constructor() {
    super({
      slug: "hl-bank-isavings",
      routeSegment: "isavings",
      name: "HL Bank iSavings",
      url: "https://www.hlbank.com.sg/en/personal-banking/deposits/savings-account/isavings-account.html",
      description:
        "Tiered: 1.00% (first $20K), 0.68% (next $180K), 1.08% (next $2.8M), 0.08% (above $3M).\nNo salary crediting, card spend or bill payments. Minimum age 16.",
      intro:
        "HL Bank's iSavings pays its highest rate on the first S$20,000 and again on the S$200,000-to-S$3 million band, while very large balances above S$3 million earn a much lower rate. The calculator applies the published daily-balance tiers with no qualifying conditions.",
    });
  }
}
