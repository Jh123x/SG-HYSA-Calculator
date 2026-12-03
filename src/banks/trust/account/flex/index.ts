import { Account } from "../../../core/account";
import { TrustFlexHistory } from "./history";
import { TrustFlexInfo } from "./info";

export class TrustFlexAccount extends Account {
  readonly info = new TrustFlexInfo();
  readonly history = new TrustFlexHistory().snapshots;
}
