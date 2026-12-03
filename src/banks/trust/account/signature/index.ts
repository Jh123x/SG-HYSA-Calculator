import { Account } from "../../../core/account";
import { TrustSignatureHistory } from "./history";
import { TrustSignatureInfo } from "./info";

export class TrustSignatureAccount extends Account {
  readonly info = new TrustSignatureInfo();
  readonly history = new TrustSignatureHistory().snapshots;
}
