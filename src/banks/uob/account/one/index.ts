import { Account } from "../../../core/account";
import { UobOneHistory } from "./history";
import { UobOneInfo } from "./info";

export class UobOneAccount extends Account {
  readonly info = new UobOneInfo();
  readonly history = new UobOneHistory().snapshots;
}
