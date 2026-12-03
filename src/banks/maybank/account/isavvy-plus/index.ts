import { Account } from "../../../core/account";
import { MaybankIsavvyPlusHistory } from "./history";
import { MaybankIsavvyPlusInfo } from "./info";

export class MaybankIsavvyPlusAccount extends Account {
  readonly info = new MaybankIsavvyPlusInfo();
  readonly history = new MaybankIsavvyPlusHistory().snapshots;
}
