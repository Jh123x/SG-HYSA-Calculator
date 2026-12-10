import { AccountInfo } from "@/banks/core/account_info";

export class DbsMultiplierInfo extends AccountInfo {
  constructor() {
    super({
      slug: "dbs-multiplier-account",
      routeSegment: "multiplier-account",
      name: "DBS Multiplier",
      url: "https://www.dbs.com.sg/personal/deposits/bank-earn/multiplier",
      description:
        "Not eligible if you are younger than 18.\nSpending includes credit card / paylah retail spend.\nInsurance premiums and investment contributions are recognised monthly (1/12 of the yearly amount), and only for the 12 months after the transaction (the current cycle).\nInvestments need at least S$100/month (S$1,200/year here), or a S$1,000+ lump sum counted in the month it is invested.",
      intro:
        "DBS Multiplier counts income, card spending and eligible transactions, then pays a higher tier as more categories and a larger transaction total are met. The bonus is capped at S$100,000 (or S$50,000 with only one category), and the account is open only to people aged 18 and above, so age affects the result here.",
    });
  }
}
