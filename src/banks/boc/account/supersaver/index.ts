import { Account } from "../../../core/account";
import { BocSuperSaverHistory } from "./history";
import { BocSuperSaverInfo } from "./info";

export class BocSuperSaverAccount extends Account {
  readonly info = new BocSuperSaverInfo();
  readonly history = new BocSuperSaverHistory().snapshots;
}
