import { AccountInfo } from "@/banks/core/account_info";

export class TrustSignatureInfo extends AccountInfo {
  constructor() {
    super({
      slug: "trust-bank-signature",
      routeSegment: "signature",
      name: "Trust Bank (Signature)",
      url: "https://trustbank.sg/savings-account/",
      description:
        "Spending assumes 5 × S$30 transactions if total spend exceeds S$150.",
      intro:
        "Trust Bank Signature pays a base rate plus extra for salary credit, card spending and a S$100,000 average balance, with a further bump for NTUC union members. The boosted rate applies to the first S$1.2 million, so most savers stay inside the cap; the calculator shows which of the account's conditions your profile already meets.",
    });
  }
}
