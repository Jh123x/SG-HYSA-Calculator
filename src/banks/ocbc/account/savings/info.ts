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
      intro:
        "OCBC Savings is the plain deposit account in this comparison: no salary credit, card spending or monthly top-up is required, and the same rate applies to every dollar. That makes it a useful baseline for seeing what a condition-free account pays, because the effective rate stays flat at any balance.",
    });
  }
}
