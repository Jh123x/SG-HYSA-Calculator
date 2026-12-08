import { AccountInfo } from "@/banks/core/account_info";

export class OcbcSavingsInfo extends AccountInfo {
  constructor() {
    super({
      slug: "ocbc-savings-account",
      routeSegment: "savings-account",
      name: "OCBC Savings",
      url: "https://www.ocbc.com/personal-banking/deposits/accounts-interest-rates.page",
      description:
        "Basic savings account: 0.05% p.a. on the entire balance.\nNo bonus categories, salary credit or card spend required.",
    });
  }
}
