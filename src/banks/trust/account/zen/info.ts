import { AccountInfo } from "@/banks/core/account_info";

export class TrustZenInfo extends AccountInfo {
  constructor() {
    super({
      slug: "trust-bank-zen",
      routeSegment: "zen",
      name: "Trust Bank (Zen)",
      url: "https://trustbank.sg/savings-account/",
      description: "Flat 0.4% p.a. on balances up to S$1,200,000",
    });
  }
}
