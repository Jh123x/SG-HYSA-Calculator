import { Account } from "@/banks/core/account";
import { PosbSavingsHistory } from "./history";
import { PosbSavingsInfo } from "./info";

export class PosbSavingsAccount extends Account {
  readonly info = new PosbSavingsInfo();
  readonly history = new PosbSavingsHistory().snapshots;
}
