import { Account } from "@/banks/core/account";
import { HlfPremiumSaverHistory } from "./history";
import { HlfPremiumSaverInfo } from "./info";

export class HlfPremiumSaverAccount extends Account {
  readonly info = new HlfPremiumSaverInfo();
  readonly history = new HlfPremiumSaverHistory().snapshots;
}
