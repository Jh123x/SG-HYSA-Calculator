import { AccountInfo } from "@/banks/core/account_info";

export class ChocolateFinanceInfo extends AccountInfo {
  constructor() {
    super({
      slug: "chocolate-finance",
      routeSegment: "savings",
      name: "Chocolate Finance",
      url: "https://www.chocolatefinance.com/",
      description:
        "1st 20k 2.2% p.a., next 130k 1.9% p.a.\nAbove the guaranteed 150k is treated as 0% here (not guaranteed; no longer savings).\nTop-Up Programme on the first 150k runs until 30 Jun 2027.\n**Note: This is not a bank**\n[Referral link](https://share.chocolate.app/nxW9/l0tqqxem)",
      intro:
        "Chocolate Finance is not a bank: it is a non-bank provider, and only the first S$150,000 is covered by its Top-Up Programme. This calculator treats anything above that cap as earning nothing rather than projecting an investment return, so the effective rate falls to zero once the balance passes S$150,000.",
    });
  }
}
