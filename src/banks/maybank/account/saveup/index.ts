import { Account } from "../../../core/account";
import { MaybankSaveUpHistory } from "./history";
import { MaybankSaveUpInfo } from "./info";

export class MaybankSaveUpAccount extends Account {
  readonly info = new MaybankSaveUpInfo();
  readonly history = new MaybankSaveUpHistory().snapshots;
}
