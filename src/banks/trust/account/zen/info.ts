import { AccountInfo } from "@/banks/core/account_info";

export class TrustZenInfo extends AccountInfo {
  constructor() {
    super({
      slug: "trust-bank-zen",
      routeSegment: "zen",
      name: "Trust Bank (Zen)",
      url: "https://trustbank.sg/savings-account/",
      description: "Flat 0.4% p.a. on balances up to S$1,200,000",
      intro:
        "Trust Bank Zen is the simplest of the Trust accounts: no salary, card or balance conditions, and a single flat rate on the balance up to S$1.2 million. That makes it a low-effort benchmark rather than a bonus account, and the calculator applies the same rate at every balance below the cap.",
    });
  }
}
