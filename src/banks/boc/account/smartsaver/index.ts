import { Account } from "@/banks/core/account";
import { BocSmartSaverHistory } from "./history";
import { BocSmartSaverInfo } from "./info";

export class BocSmartSaverAccount extends Account {
  readonly info = new BocSmartSaverInfo();
  readonly history = new BocSmartSaverHistory().snapshots;
}
