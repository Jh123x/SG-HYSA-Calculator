import { Account } from "@/banks/core/account";
import { CimbStarSaverHistory } from "./history";
import { CimbStarSaverInfo } from "./info";

export class CimbStarSaverAccount extends Account {
  readonly info = new CimbStarSaverInfo();
  readonly history = new CimbStarSaverHistory().snapshots;
}
