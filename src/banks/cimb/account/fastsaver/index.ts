import { Account } from "../../../core/account";
import { CimbFastSaverHistory } from "./history";
import { CimbFastSaverInfo } from "./info";

export class CimbFastSaverAccount extends Account {
  readonly info = new CimbFastSaverInfo();
  readonly history = new CimbFastSaverHistory().snapshots;
}
