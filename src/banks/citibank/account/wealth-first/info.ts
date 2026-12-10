import { AccountInfo } from "@/banks/core/account_info";

export class CitiWealthFirstInfo extends AccountInfo {
  constructor() {
    super({
      slug: "citi-wealth-first-account",
      routeSegment: "wealth-first-account",
      name: "Citi Wealth First",
      url: "https://www.citibank.com.sg/personal-banking/deposits/citi-wealth-first-saving-account",
      description:
        "Only Citigold and above members above 18 years old can access this perk (IE: more than 250k avg balance)\nBonus interest capped at first $250k (Citigold tier).\n*Assumes Citigold tier. Citi Private clients enjoy higher rates (capped at first $500k).",
      intro:
        "Citi Wealth First is a Citigold-tier product: it requires at least S$250,000 in the account and is open only to adults, so smaller balances earn nothing here. On top of the base rate it adds bonuses for spending, investments, insurance, a home loan, salary credit and a rising balance, all capped at S$250,000.",
    });
  }
}
