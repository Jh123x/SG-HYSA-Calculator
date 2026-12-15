import { AccountInfo } from "@/banks/core/account_info";

export class SingFinanceGoSaversInfo extends AccountInfo {
  constructor() {
    super({
      slug: "singfinance-gosavers",
      routeSegment: "gosavers",
      name: "SingFinance GoSavers",
      url: "https://www.singfinance.com.sg/gosavers-account/",
      description:
        "Tiered: 1.60% (first $100K), 1.30% (next $150K), 1.28% (next $150K), 1.29% (next $100K), 1.30% (above $500K).\nNo salary credit, card spend or lock-in. Minimum age 16.",
      intro:
        "GoSavers is SingFinance's no-frills savings account: no salary crediting, card spend or minimum balance, with interest credited monthly. Eligible Singapore-dollar deposits are SDIC-insured even though SingFinance is a finance company rather than a bank.",
    });
  }
}
