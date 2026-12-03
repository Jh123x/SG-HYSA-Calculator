import { Account } from "../../../core/account";
import { GxsSavingsHistory } from "./history";
import { GxsSavingsInfo } from "./info";

export class GxsSavingsAccount extends Account {
  readonly info = new GxsSavingsInfo();
  readonly history = new GxsSavingsHistory().snapshots;
}
