import { Account } from "../../../core/account";
import { TrustZenHistory } from "./history";
import { TrustZenInfo } from "./info";

export class TrustZenAccount extends Account {
  readonly info = new TrustZenInfo();
  readonly history = new TrustZenHistory().snapshots;
}
