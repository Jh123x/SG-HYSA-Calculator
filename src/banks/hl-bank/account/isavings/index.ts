import { Account } from "@/banks/core/account";
import { HlBankISavingsHistory } from "./history";
import { HlBankISavingsInfo } from "./info";

export class HlBankISavingsAccount extends Account {
  readonly info = new HlBankISavingsInfo();
  readonly history = new HlBankISavingsHistory().snapshots;
}
