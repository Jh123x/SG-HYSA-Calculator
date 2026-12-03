import { Account } from "../../../core/account";
import { DbsMultiplierHistory } from "./history";
import { DbsMultiplierInfo } from "./info";

export class DbsMultiplierAccount extends Account {
  readonly info = new DbsMultiplierInfo();
  readonly history = new DbsMultiplierHistory().snapshots;
}
