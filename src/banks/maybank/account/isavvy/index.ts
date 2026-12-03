import { Account } from "../../../core/account";
import { MaybankIsavvyHistory } from "./history";
import { MaybankIsavvyInfo } from "./info";

export class MaybankIsavvyAccount extends Account {
  readonly info = new MaybankIsavvyInfo();
  readonly history = new MaybankIsavvyHistory().snapshots;
}
