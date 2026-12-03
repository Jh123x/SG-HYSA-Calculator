import { AccountInfo } from "../../../core/account_info";

export class TrustSignatureInfo extends AccountInfo {
  constructor() {
    super({
      slug: "trust-bank-signature",
      name: "Trust Bank (Signature)",
      url: "https://trustbank.sg/savings-account/",
      description:
        "Spending assumes 5 × S$30 transactions if total spend exceeds S$150.",
    });
  }
}
