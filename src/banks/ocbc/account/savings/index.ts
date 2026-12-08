import { Account } from "@/banks/core/account";
import { OcbcSavingsHistory } from "./history";
import { OcbcSavingsInfo } from "./info";

export class OcbcSavingsAccount extends Account {
  readonly info = new OcbcSavingsInfo();
  readonly history = new OcbcSavingsHistory().snapshots;
}
