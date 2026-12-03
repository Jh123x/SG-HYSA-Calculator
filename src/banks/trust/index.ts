import { Bank } from "@/banks/core/bank";
import { TrustFlexAccount } from "./account/flex";
import { TrustSignatureAccount } from "./account/signature";
import { TrustZenAccount } from "./account/zen";
import { TrustBankInfo } from "./info";

export class TrustBank extends Bank {
  readonly info = new TrustBankInfo();
  readonly accounts = [
    new TrustSignatureAccount(),
    new TrustZenAccount(),
    new TrustFlexAccount(),
  ];
}
