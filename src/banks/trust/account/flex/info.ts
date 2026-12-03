import { AccountInfo } from "@/banks/core/account_info";

export class TrustFlexInfo extends AccountInfo {
  constructor() {
    super({
      slug: "trust-bank-flex",
      routeSegment: "flex",
      name: "Trust Bank (Flex)",
      url: "https://trustbank.sg/trust-plus/",
      description:
        "Flex Plan: picks top 3 qualifying bonus scoops.\nScoops: salary $1.5K (+0.45%), 5×$30 spend (+0.20% NTUC/+0.10%), $100K ADB (+0.30%), Invest $20K (+0.70%), ADB increase $3K (+0.20%).\n**Trust+ required (min S$100K).**",
    });
  }
}
