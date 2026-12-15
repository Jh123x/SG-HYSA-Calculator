import { Account } from "@/banks/core/account";
import { SingFinanceGoSaversHistory } from "./history";
import { SingFinanceGoSaversInfo } from "./info";

export class SingFinanceGoSaversAccount extends Account {
  readonly info = new SingFinanceGoSaversInfo();
  readonly history = new SingFinanceGoSaversHistory().snapshots;
}
